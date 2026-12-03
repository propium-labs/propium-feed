#!/usr/bin/env node
// propium-feed book | check [url] | sign <vault>
//   book   live HYPE slippage table from HyperCore (no key)
//   check  fetch the public feed and verify its signature against the published signer
//   sign   sign a fresh update for <vault> with FEED_SIGNER_KEY from the environment (for self-hosting)
import type { Address, Hex } from "viem";
import { loadBook } from "../src/hypercore.ts";
import { SIZES, slipPoints } from "../src/points.ts";
import { buildUpdate, signUpdate, type PriceUpdate } from "../src/sign.ts";
import { verifyUpdate } from "../src/verify.ts";

export const FEED_URL = "https://dapp.propium.app/api/feed";
export const PUBLISHED_SIGNER = "0x8c11043AEec8b33855aD6cd4e789C5de9F8B5c93" as Address;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const bps = (c: number) => `${(c / 100).toFixed(2)} bp`;

async function book() {
	const b = await loadBook();
	const { mid, slip } = slipPoints(b.bids, b.asks);
	console.log(`HYPE mid ${mid}`);
	SIZES.forEach((s, i) => console.log(`  ${usd(s).padEnd(9)} ${bps(slip[i])}`));
}

type FeedJson = {
	signature: Hex;
	domain: { verifyingContract: string };
	update: { coreHeight: string; timestamp: string; mid: string; sizeUsd: number[]; slipBps: number[] };
};

async function check(url = FEED_URL) {
	const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
	if (!r.ok) throw new Error(`feed ${r.status}`);
	const j = (await r.json()) as FeedJson;
	const u: PriceUpdate = {
		coreHeight: BigInt(j.update.coreHeight),
		timestamp: BigInt(j.update.timestamp),
		mid: BigInt(j.update.mid),
		sizeUsd: j.update.sizeUsd.map(BigInt) as unknown as PriceUpdate["sizeUsd"],
		slipBps: j.update.slipBps as unknown as PriceUpdate["slipBps"],
	};
	const ok = await verifyUpdate(j.domain.verifyingContract, u, j.signature, PUBLISHED_SIGNER);
	const age = Math.floor(Date.now() / 1000) - Number(u.timestamp);
	console.log(`${ok ? "valid" : "INVALID"} signature from ${PUBLISHED_SIGNER}, mid ${Number(u.mid) / 1e18}, age ${age}s`);
	if (!ok) process.exitCode = 1;
}

async function sign(vault?: string) {
	const key = process.env.FEED_SIGNER_KEY as Hex | undefined;
	if (!vault || !key) throw new Error("usage: FEED_SIGNER_KEY=0x… propium-feed sign <vault>");
	const u = buildUpdate(await loadBook());
	const s = await signUpdate(key, vault, u);
	console.log(JSON.stringify({ ...s, update: u }, (_, v) => (typeof v === "bigint" ? String(v) : v), 2));
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const [cmd, arg] = process.argv.slice(2);
	const run =
		cmd === "book" ? book() : cmd === "check" ? check(arg) : cmd === "sign" ? sign(arg) : Promise.reject(new Error("usage: propium-feed book | check [url] | sign <vault>"));
	run.catch((e) => {
		console.error(e instanceof Error ? e.message : e);
		process.exitCode = 1;
	});
}
