import assert from "node:assert/strict";
import { test } from "node:test";
import { zeroAddress } from "viem";
import { generatePrivateKey, privateKeyToAddress } from "viem/accounts";
import { buildUpdate, signUpdate } from "../src/sign.ts";
import { recoverSigner, verifyUpdate } from "../src/verify.ts";

const book = { time: 1, bids: [{ px: 29.99, sz: 1e6 }], asks: [{ px: 30.01, sz: 1e6 }] };
const key = generatePrivateKey();
const vault = "0x6ad546949f852fa1ea65c92c52dce5cf543ca888";

test("round trip recovers the signer", async () => {
	const u = buildUpdate(book);
	const { signature, signer } = await signUpdate(key, vault, u);
	assert.equal(await recoverSigner(vault, u, signature), signer);
	assert.equal(await verifyUpdate(vault, u, signature, privateKeyToAddress(key)), true);
});

test("a changed price or another vault fails", async () => {
	const u = buildUpdate(book);
	const { signature } = await signUpdate(key, vault, u);
	const me = privateKeyToAddress(key);
	assert.equal(await verifyUpdate(vault, { ...u, mid: u.mid + 1n }, signature, me), false);
	assert.equal(await verifyUpdate(zeroAddress, u, signature, me), false);
});

test("a falling slippage table is rejected", async () => {
	const u = { ...buildUpdate(book), slipBps: [500, 400, 600, 700] as const };
	const { signature } = await signUpdate(key, vault, u);
	assert.equal(await verifyUpdate(vault, u, signature, privateKeyToAddress(key)), false);
});
