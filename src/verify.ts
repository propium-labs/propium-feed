// Check a signed update off-chain the way the vault does: recover the EIP-712 signer and compare.
import { isAddressEqual, recoverTypedDataAddress, type Address, type Hex } from "viem";
import { domain, types, type PriceUpdate } from "./sign.ts";

export async function recoverSigner(vault: string, message: PriceUpdate, signature: Hex): Promise<Address> {
	return recoverTypedDataAddress({ domain: domain(vault), types, primaryType: "PriceUpdate", message, signature });
}

/** True when `signature` over `message` for `vault` comes from `expected`, and the size table is valid for the contract. */
export async function verifyUpdate(vault: string, message: PriceUpdate, signature: Hex, expected: Address) {
	for (let i = 1; i < 4; i++) {
		if (message.sizeUsd[i] <= message.sizeUsd[i - 1] || message.slipBps[i] < message.slipBps[i - 1]) return false;
	}
	return isAddressEqual(await recoverSigner(vault, message, signature), expected);
}
