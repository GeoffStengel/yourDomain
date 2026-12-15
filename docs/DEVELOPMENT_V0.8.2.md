# YourDomain v0.8.2 — Reliability and performance

Browser flow covered discovery before connection, local confirmation, actual two-minute waiting, page reload, reconnect, final purchase and owner readback. The separate management journey exercised both records, transfer and the new owner's empty records. Reliability mode used a 320 px viewport for standard-only pricing, a native disclosure activated with Space, initial focus on Go back, Escape dismissal, offline clearing, then recovery at 75 ms latency with throttled throughput. No third-party wallet, public RPC, live gateway or real funds.

Seven lab integration tests covered duplicate confirmation under concurrency, account mismatch, stale price and block identity, expiry, cancellation, withheld discount, malformed identifiers, record lifecycle, wrong network, bytecode, unsupported methods and failures. Reverted receipts and a transport interruption were simulated at the test boundary. The integration tests accelerate time by adjusting a private test timestamp. The browser did not. Optional MOOP lookup and wrong-network regressions also remain in the v0.7.0 suite.

## Footprint

The v0.7.0 frontend was 309,240 bytes. This checkpoint has 417,127 bytes across 41 public frontend files including the license. Artwork CSS is unchanged at 174,691 bytes, approximately 131 KB encoded. The artwork generator is 4,516 bytes. The motion initializer is 2,712 bytes. One optional local runtime dependency, GSAP core, is 72,435 bytes plus 4,497 license bytes. [Source and integrity details](DEVELOPMENT_V0.8.1.md).

Edge navigation plus resource timing, loopback Discover before interaction. Body size measures encoded bodies. Transfer includes browser-estimated response overhead. The reduced pass used a second navigation, so icon caching may differ. This is not a packet capture. Registration RPC and worker traffic are outside the initial-page measurement.

| Configuration | Encoded body | Transfer |
| --- | ---: | ---: |
| Before compression | 359,303 | 367,403 |
| Fixed text assets compressed | 203,123 | 211,223 |
| Compressed, reduced motion | 174,398 | 181,898 |

The core itself transferred 28,701 bytes with compression, zero in reduced-motion mode. Only fixed CSS and JS are compressed. No per-session HTML or API responses are compressed. The browser qualified current Edge on Windows with mobile emulation. Real devices, other engines, screen readers and persistent RPC outages remain independent validation tasks.
