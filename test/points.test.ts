import assert from "node:assert/strict";
import { test } from "node:test";
import { SHORT_BOOK_SLIP, slipPoints, toX18 } from "../src/points.ts";

const asks = [{ px: 30.01, sz: 100 }, { px: 30.05, sz: 1000 }, { px: 30.2, sz: 100000 }];
const bids = [{ px: 29.99, sz: 100 }, { px: 29.95, sz: 1000 }, { px: 29.8, sz: 100000 }];

test("mid and four non-decreasing points", () => {
	const { mid, slip } = slipPoints(bids, asks);
	assert.equal(mid, 30);
	assert.equal(slip.length, 4);
	for (let i = 1; i < 4; i++) assert.ok(slip[i] >= slip[i - 1]);
	// 1k fills in the first two levels: a bit over 3.33 bps
	assert.ok(slip[0] > 333 && slip[0] < 1000, String(slip[0]));
});

test("a thin book reports the short-book slippage", () => {
	assert.deepEqual(slipPoints([{ px: 29.99, sz: 1 }], [{ px: 30.01, sz: 1 }]).slip, Array(4).fill(SHORT_BOOK_SLIP));
});

test("an empty side throws", () => {
	assert.throws(() => slipPoints([], asks), /empty book/);
});

test("toX18 keeps 8 decimals", () => {
	assert.equal(toX18(30.0043), 30004300000000000000n);
});
