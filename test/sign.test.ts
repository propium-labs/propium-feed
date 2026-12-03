import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeAbiParameters, zeroAddress } from "viem";
import { generatePrivateKey } from "viem/accounts";
import { buildUpdate, signUpdate, types } from "../src/sign.ts";

const book = { time: 1_764_700_000_000, bids: [{ px: 29.99, sz: 1e6 }], asks: [{ px: 30.01, sz: 1e6 }] };

test("buildUpdate fills every PriceUpdate field", () => {
	const u = buildUpdate(book, 1_764_700_000_500);
	assert.equal(u.coreHeight, 1_764_700_000_000n);
	assert.equal(u.timestamp, 1_764_700_000n);
	assert.equal(u.mid, 30n * 10n ** 18n);
	assert.deepEqual(u.sizeUsd, [1_000n, 25_000n, 100_000n, 500_000n]);
});

test("hookData decodes back to the update and signature", async () => {
	const u = buildUpdate(book);
	const s = await signUpdate(generatePrivateKey(), zeroAddress, u);
	assert.equal(s.signature.length, 132);
	const [dec, sig] = decodeAbiParameters([{ type: "tuple", components: types.PriceUpdate }, { type: "bytes" }], s.hookData);
	assert.equal(dec.mid, u.mid);
	assert.equal(sig, s.signature);
});
