# ADR 0003 — Independent namespace

**Status** Accepted architecture direction. Extension, taxonomy and canonicalization details are open.

YourDomain will specify its own extensions, normalized name rules, token identifiers and public resolution interfaces. Use a stable namespace and extension identifier, and publish deterministic encoding vectors. The demo uses reserved suffixes as fixtures.

This preserves independence and requires explicit handling of name collisions, lookalikes and software adoption. A compatible client or gateway is a separate access mechanism. [Namespace research](../research/ETHEREUM_NAMING_RESEARCH.md)
