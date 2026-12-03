// EIP-712 PriceUpdate, the exact struct PropiumVault.pushPrice and swap hookData verify.
import { encodeAbiParameters, getAddress, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { SIZES, slipPoints, toX18 } from "./points.ts";
import type { Level } from "./book.ts";

export const CHAIN_ID = 99901; // Elysium
export const types = {
	PriceUpdate: [
		{ name: "coreHeight", type: "uint64" },
		{ name: "timestamp", type: "uint64" },
		{ name: "mid", type: "uint128" },
		{ name: "sizeUsd", type: "uint64[4]" },
		{ name: "slipBps", type: "uint32[4]" },
	],
} as const;

export type PriceUpdate = {
	coreHeight: bigint;
	timestamp: bigint;
	mid: bigint;
	sizeUsd: readonly [bigint, bigint, bigint, bigint];
	slipBps: readonly [number, number, number, number];
};

export const domain = (vault: string) => ({ name: "Propium", version: "1", chainId: CHAIN_ID, verifyingContract: getAddress(vault) }) as const;

/** PriceUpdate from a book. v1: coreHeight carries the HyperCore book time in ms, which always increases. */
export function buildUpdate(book: { time: number; bids: Level[]; asks: Level[] }, now = Date.now()): PriceUpdate {
	const { mid, slip } = slipPoints(book.bids, book.asks);
	return {
		coreHeight: BigInt(book.time),
		timestamp: BigInt(Math.floor(now / 1000)),
		mid: toX18(mid),
		sizeUsd: SIZES.map(BigInt) as unknown as PriceUpdate["sizeUsd"],
		slipBps: slip as unknown as PriceUpdate["slipBps"],
	};
}

/** Sign for one vault. Returns the signature and ready-made swap hookData: abi.encode(PriceUpdate, bytes). */
export async function signUpdate(key: Hex, vault: string, message: PriceUpdate) {
	const account = privateKeyToAccount(key);
	const signature = await account.signTypedData({ domain: domain(vault), types, primaryType: "PriceUpdate", message });
	const hookData = encodeAbiParameters([{ type: "tuple", components: types.PriceUpdate }, { type: "bytes" }], [message, signature]);
	return { signer: account.address, signature, hookData };
}
