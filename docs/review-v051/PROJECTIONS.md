# Capacity projections

Generated from [the model](../../protocol/scripts/review_scale.py) and [prior receipts](../security-v050/receipts.json). Every row is arithmetic. Real VM samples and assumptions are in [the measurement notes](SCALE.md).

## START live value bytes

N names, distinct holders, one short label each. Four occupied words per name plus two per short catalog entry. Multiply by 32. Excludes global state, commitments, approvals, records, indexing, tree nodes and database overhead.

| N | E = 1 | E = 10 | E = 100 | E = 1,000 |
|---:|---:|---:|---:|---:|
| 0 | 64 | 640 | 6,400 | 64,000 |
| 100 | 12,864 | 13,440 | 19,200 | 76,800 |
| 1,000 | 128,064 | 128,640 | 134,400 | 192,000 |
| 10,000 | 1,280,064 | 1,280,640 | 1,286,400 | 1,344,000 |
| 100,000 | 12,800,064 | 12,800,640 | 12,806,400 | 12,864,000 |
| 1,000,000 | 128,000,064 | 128,000,640 | 128,006,400 | 128,064,000 |
| 10,000,000 | 1,280,000,064 | 1,280,000,640 | 1,280,006,400 | 1,280,064,000 |
| 100,000,000 | 12,800,000,064 | 12,800,000,640 | 12,800,006,400 | 12,800,064,000 |

## END live value bytes

## START workload sensitivity

Dense means 13 occupied words per name for long labels, distinct owners and maximum pointers. The registration column approximates one owner's sequential 8-byte purchases at fixed fee and identical gas conditions. Logs assume one successful commit, mint and registration, one record update and one transfer per name. Index budget assumes 256 bytes per modeled log. Reconciliation reads ownership, epoch and website once each. Daily load assumes one lookup session per ten names with four logical calls per session.

| N | Dense bytes | Purchase gas | Logs | Index bytes | Recheck calls | Calls/day |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 100 | 41,600 | 20,374,100 | 500 | 128,000 | 300 | 40 |
| 1,000 | 416,000 | 203,433,200 | 5,000 | 1,280,000 | 3,000 | 400 |
| 10,000 | 4,160,000 | 2,034,024,200 | 50,000 | 12,800,000 | 30,000 | 4,000 |
| 100,000 | 41,600,000 | 20,339,934,200 | 500,000 | 128,000,000 | 300,000 | 40,000 |
| 1,000,000 | 416,000,000 | 203,399,034,200 | 5,000,000 | 1,280,000,000 | 3,000,000 | 400,000 |
| 10,000,000 | 4,160,000,000 | 2,033,990,034,200 | 50,000,000 | 12,800,000,000 | 30,000,000 | 4,000,000 |
| 100,000,000 | 41,600,000,000 | 20,339,900,034,200 | 500,000,000 | 128,000,000,000 | 300,000,000 | 40,000,000 |

## END workload sensitivity

## START alternative deployment scenario

The catalog model assumes two short-value writes per extension and uses ID 1's receipt as a proxy. The isolation comparison repeats the entire tested stack once per extension, activating just one ID each. This is a cost illustration. Actual isolated designs could remove duplicated functionality. At 10 gwei multiply gas by 0.00000001 for ETH.

| Extensions | One stack plus entries (gas) | Repeated stacks plus entries (gas) |
|---:|---:|---:|
| 1 | 6,046,256 | 6,046,256 |
| 10 | 6,672,206 | 60,462,560 |
| 100 | 12,931,706 | 604,625,600 |
| 1,000 | 75,526,706 | 6,046,256,000 |

## END alternative deployment scenario
