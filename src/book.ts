// Hedge-cost math on a HyperCore L2 book. A trader buying HYPE leaves the vault short, so its hedge buys and walks the asks.
export type Level = { px: number; sz: number };
export type Side = "buy" | "sell";

/** Fill `usd` notional against levels (best first). `short` = the visible book ran out before the size was filled. */
export function walk(levels: Level[], usd: number) {
	let rem = usd, cost = 0, qty = 0, used = 0;
	for (const l of levels) {
		if (rem <= 0) break;
		const take = Math.min(rem, l.px * l.sz);
		qty += take / l.px;
		cost += take;
		rem -= take;
		used++;
	}
	return { vwap: qty ? cost / qty : NaN, qty, used, short: rem > 1e-6 };
}

/** Slippage of a fill at `vwap` against `mid`, in bps, positive when the fill is worse than mid. */
export const slipBps = (vwap: number, mid: number, side: Side) => (side === "buy" ? vwap / mid - 1 : 1 - vwap / mid) * 1e4;

/** Append coarse (aggregated) levels beyond the last fine level, so large sizes see deeper liquidity. */
export function merge(fine: Level[], coarse: Level[], up: boolean): Level[] {
	const last = fine[fine.length - 1]?.px ?? 0;
	return [...fine, ...coarse.filter((l) => (up ? l.px > last : l.px < last))];
}
