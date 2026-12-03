// HyperCore info API: HYPE L2 book, fine levels plus an aggregated (4 significant figures) view for depth.
import { merge, type Level } from "./book.ts";

export const INFO_URL = "https://api.hyperliquid.xyz/info";

type Book = { time: number; levels: { px: string; sz: string }[][] };
const lv = (xs: { px: string; sz: string }[]): Level[] => xs.map((x) => ({ px: +x.px, sz: +x.sz }));

async function info(body: object, url: string): Promise<Book> {
	const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(4000) });
	if (!r.ok) throw new Error(`hypercore ${r.status}`);
	return r.json() as Promise<Book>;
}

/** Bids and asks (best first) with coarse levels appended, and the book time in ms. */
export async function loadBook(coin = "HYPE", url = INFO_URL) {
	const [f, c] = await Promise.all([info({ type: "l2Book", coin }, url), info({ type: "l2Book", coin, nSigFigs: 4 }, url)]);
	return { time: f.time, bids: merge(lv(f.levels[0]), lv(c.levels[0]), false), asks: merge(lv(f.levels[1]), lv(c.levels[1]), true) };
}
