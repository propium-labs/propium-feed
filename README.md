# propium-feed

The signed HYPE price feed for the [Propium](https://propium.app) vault on Elysium (chain 99901).

Each update is the HyperCore HYPE mid plus the hedge slippage of four trade sizes, read from HyperCore's live order book
and signed as an EIP-712 `PriceUpdate`. `PropiumVault` accepts it through `pushPrice` or as swap `hookData`, and prices
every swap from it. Contract: [propium-contracts](https://github.com/propium-labs/propium-contracts).

| | |
|---|---|
| Public endpoint | `GET https://dapp.propium.app/api/feed` (live) |
| Signer | `0x8c11043AEec8b33855aD6cd4e789C5de9F8B5c93` |
| Sizes | $1,000 / $25,000 / $100,000 / $500,000 |
| Slippage unit | hundredths of a bp, worst side, non-decreasing, 1% when the visible book cannot fill the size |
| Vault deployment | In progress (until then the endpoint signs for `verifyingContract` 0x0; pass `?vault=0x…`) |

## Check the live feed yourself

```sh
pnpm install
node bin/propium-feed.ts check   # valid signature from 0x8c11…5C93, mid …, age …s
node bin/propium-feed.ts book    # the slippage table straight from HyperCore, no key
```

## Library

```ts
import { loadBook, buildUpdate, signUpdate, verifyUpdate } from "propium-feed";

const update = buildUpdate(await loadBook());
const { signature, hookData } = await signUpdate(key, vault, update);
await verifyUpdate(vault, update, signature, signerAddress); // true
```

| Module | What it does |
|---|---|
| `src/book.ts` | Walk a size through an L2 book, slippage in bps, merge aggregated depth |
| `src/points.ts` | The four-size slippage table and the 18-decimal mid |
| `src/hypercore.ts` | Load the HYPE book from the HyperCore info API |
| `src/sign.ts` | EIP-712 types, domain, signing and `hookData` |
| `src/verify.ts` | Recover the signer and reject tables the contract would refuse |

`v1` limits: `coreHeight` carries HyperCore's book time in ms because the info API has no block height. Reading
HyperCore directly from the contract waits on Elysium's HyperCore read precompile (in progress).

## Develop

```sh
pnpm test        # node --test
pnpm typecheck
```

Releases: tags `vX.Y.Z` publish a GitHub release from [CHANGELOG.md](CHANGELOG.md). License: MIT.
