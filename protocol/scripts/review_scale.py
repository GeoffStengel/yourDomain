"""START constant-memory arithmetic. No RPC calls, name generation or deployment."""
import json
from pathlib import Path

docs = Path(__file__).resolve().parents[2] / "docs"
samples = json.loads((docs / "security-v050/receipts.json").read_bytes())
gas = {row["case"]: row["gas"] for row in samples["rows"]}
first = gas["standard 8 commit"] + gas["standard 8 reveal"]
repeat = gas["standard 8 repeat commit"] + gas["standard 8 repeat reveal"]
assert first == 237599 and repeat == 203399
sizes = (0, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000)
extensions = (1, 10, 100, 1000)
lines = [
    "# Capacity projections", "",
    "Generated from [the model](../../protocol/scripts/review_scale.py) and [prior receipts](../security-v050/receipts.json). "
    "Every row is arithmetic. Real VM samples and assumptions are in [the measurement notes](SCALE.md).",
    "", "## START live value bytes", "",
    "N names, distinct holders, one short label each. Four occupied words per name plus two per short catalog entry. "
    "Multiply by 32. Excludes global state, commitments, approvals, records, indexing, tree nodes and database overhead.", "",
    "| N | E = 1 | E = 10 | E = 100 | E = 1,000 |", "|---:|---:|---:|---:|---:|"
]
for n in sizes:
    lines.append(f"| {n:,} | " + " | ".join(f"{(4*n+2*e)*32:,}" for e in extensions) + " |")
lines += ["", "## END live value bytes", "", "## START workload sensitivity", "",
          "Dense means 13 occupied words per name for long labels, distinct owners and maximum pointers. "
          "The registration column approximates one owner's sequential 8-byte purchases at fixed fee and identical gas conditions. "
          "Logs assume one successful commit, mint and registration, one record update and one transfer per name. "
          "Index budget assumes 256 bytes per modeled log. Reconciliation reads ownership, epoch and website once each. "
          "Daily load assumes one lookup session per ten names with four logical calls per session.", "",
          "| N | Dense bytes | Purchase gas | Logs | Index bytes | Recheck calls | Calls/day |",
          "|---:|---:|---:|---:|---:|---:|---:|"]
for n in sizes:
    cost = first + repeat * (n-1) if n else 0
    values = [n, 13*n*32, cost, 5*n, 5*n*256, 3*n, n//10*4]
    lines.append("| " + " | ".join(f"{v:,}" for v in values) + " |")
lines += ["", "## END workload sensitivity", "", "## START alternative deployment scenario", "",
          "The catalog model assumes two short-value writes per extension and uses ID 1's receipt as a proxy. "
          "The isolation comparison repeats the entire tested stack once per extension, activating just one ID each. "
          "This is a cost illustration. Actual isolated designs could remove duplicated functionality. "
          "At 10 gwei multiply gas by 0.00000001 for ETH.", "",
          "| Extensions | One stack plus entries (gas) | Repeated stacks plus entries (gas) |",
          "|---:|---:|---:|"]
deployment = gas["deploy Registrar"]
opening = next(row["gas"] for row in samples["rows"] if row["case"]=="DemoCatalog.add")
for count in extensions:
    lines.append(f"| {count:,} | {deployment+count*opening:,} | {(deployment+opening)*count:,} |")
lines += ["", "## END alternative deployment scenario"]
(docs / "review-v051").mkdir(exist_ok=True)
(docs / "review-v051/PROJECTIONS.md").write_text("\n".join(lines)+"\n", encoding="utf-8")
# END constant-memory arithmetic
