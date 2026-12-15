# Capacity scenarios · arithmetic only

The model assumes one distinct owner per short name, four occupied ownership words per name, both normalized records populated and no pending commitments. A can populate only its 66-byte URI. Every number below is a projection based on [tested layouts](BENCHMARKS.md). No public workload is inferred.

## START raw live value payload and historical workload

| Names | Bare bytes | A with URI bytes | A+ and B bytes | C and Bᶜ bytes | Logs | Index bytes | Calls/day |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 100 | 12,800 | 28,800 | 32,000 | 28,800 | 600 | 153,600 | 40 |
| 1,000 | 128,000 | 288,000 | 320,000 | 288,000 | 6,000 | 1,536,000 | 400 |
| 10,000 | 1,280,000 | 2,880,000 | 3,200,000 | 2,880,000 | 60,000 | 15,360,000 | 4,000 |
| 100,000 | 12,800,000 | 28,800,000 | 32,000,000 | 28,800,000 | 600,000 | 153,600,000 | 40,000 |
| 1,000,000 | 128,000,000 | 288,000,000 | 320,000,000 | 288,000,000 | 6,000,000 | 1,536,000,000 | 400,000 |
| 10,000,000 | 1,280,000,000 | 2,880,000,000 | 3,200,000,000 | 2,880,000,000 | 60,000,000 | 15,360,000,000 | 4,000,000 |
| 100,000,000 | 12,800,000,000 | 28,800,000,000 | 32,000,000,000 | 28,800,000,000 | 600,000,000 | 153,600,000,000 | 40,000,000 |

Add 64 bytes per short extension for its stored suffix and activation height. The 1, 10, 100 and 1,000 entry cases add 64, 640, 6,400 and 64,000 bytes respectively to each column of live payload. Add 32 bytes per abandoned commitment. A long full name of 71 bytes adds three data words relative to inline storage. A single common holder reduces balance slots by N minus one for N positive. These amounts exclude keys, trie and database overhead, contract code, global counters, approvals, history and replicas.

The normalized feed scenario assumes a commit, mint Transfer, Registered, one payment event, one content event and one resale Transfer per name. A would have five events with the same activity minus payment. Use 256 bytes per indexed row as a planning assumption. Daily traffic assumes one session for every ten names and four logical calls per session. Reads are demand-driven. The zero row assumes no users or monitoring traffic.

## END raw live value payload and historical workload
