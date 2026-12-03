// Turn a HyperCore book into the vault's slippage table: hedge slippage at four sizes, in hundredths of a bp.
import { slipBps, walk, type Level } from "./book.ts";

export const SIZES = [1_000, 25_000, 100_000, 500_000] as const; // whole USD, same as PriceUpdate.sizeUsd
export const SHORT_BOOK_SLIP = 10_000; // centi-bps (1%) when the visible book cannot fill a size

/** Worst side's slippage per size, rounded up and kept non-decreasing (the contract rejects a falling table). */
export function slipPoints(bids: Level[], asks: Level[]) {
	if (!bids.length || !asks.length) throw new Error("empty book");
	const mid = (bids[0].px + asks[0].px) / 2;
	let prev = 0;
	const slip = SIZES.map((usd) => {
		const b = walk(asks, usd), s = walk(bids, usd);
		const worst = b.short || s.short ? SHORT_BOOK_SLIP : Math.ceil(Math.max(slipBps(b.vwap, mid, "buy"), slipBps(s.vwap, mid, "sell"), 0) * 100);
		return (prev = Math.max(prev, worst));
	});
	return { mid, slip };
}

/** USD price as an 18-decimal integer (PriceUpdate.mid), keeping 8 decimals of the float. */
export const toX18 = (px: number) => BigInt(Math.round(px * 1e8)) * 10n ** 10n;
