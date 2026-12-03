# Changelog

A tag `vX.Y.Z` publishes a GitHub release with the notes below.

## v0.1.0

- `walk`, `slipBps`, `merge`: fill a size against a HyperCore L2 book and measure hedge slippage.
- `slipPoints`: slippage at $1k / $25k / $100k / $500k in hundredths of a bp, worst side, non-decreasing, 1% when the book is too thin.
- `toX18`: price as the 18-decimal integer `PriceUpdate.mid` expects.
