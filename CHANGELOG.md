# Changelog

A tag `vX.Y.Z` publishes a GitHub release with the notes below.

## v0.3.0

- `propium-feed` CLI: `book` prints the live slippage table, `check` verifies the public feed against the published signer, `sign <vault>` signs with `FEED_SIGNER_KEY` for self-hosting.
- README with the endpoint, signer and library usage.

## v0.2.0

- `loadBook`: HYPE L2 book from the HyperCore info API, fine levels plus aggregated depth.
- `buildUpdate`, `signUpdate`: EIP-712 `PriceUpdate` (domain `Propium` / `1` / chain 99901 / vault) and ready-made swap `hookData`.
- `recoverSigner`, `verifyUpdate`: check a signature off-chain and reject size tables the contract would refuse.

## v0.1.0

- `walk`, `slipBps`, `merge`: fill a size against a HyperCore L2 book and measure hedge slippage.
- `slipPoints`: slippage at $1k / $25k / $100k / $500k in hundredths of a bp, worst side, non-decreasing, 1% when the book is too thin.
- `toX18`: price as the 18-decimal integer `PriceUpdate.mid` expects.
