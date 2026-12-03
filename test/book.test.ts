import assert from "node:assert/strict";
import { test } from "node:test";
import { merge, slipBps, walk } from "../src/book.ts";

const asks = [{ px: 30.01, sz: 100 }, { px: 30.05, sz: 1000 }];

test("walk fills across levels and reports vwap", () => {
	const w = walk(asks, 3001 + 3005);
	assert.equal(w.used, 2);
	assert.equal(w.short, false);
	assert.ok(w.vwap > 30.01 && w.vwap < 30.05);
});

test("walk flags a book that cannot fill the size", () => {
	assert.equal(walk(asks, 1e9).short, true);
	assert.ok(Number.isNaN(walk([], 100).vwap));
});

test("slippage is positive against the trader on both sides", () => {
	assert.ok(Math.abs(slipBps(30.03, 30, "buy") - 10) < 1e-9);
	assert.ok(Math.abs(slipBps(29.97, 30, "sell") - 10) < 1e-9);
});

test("merge only appends coarse levels past the fine book", () => {
	assert.deepEqual(merge([{ px: 1, sz: 1 }], [{ px: 1, sz: 9 }, { px: 2, sz: 9 }], true).map((l) => l.px), [1, 2]);
	assert.deepEqual(merge([{ px: 5, sz: 1 }], [{ px: 5, sz: 9 }, { px: 4, sz: 9 }], false).map((l) => l.px), [5, 4]);
});
