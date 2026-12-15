# ADR 0001 — Static prototype architecture

**Status** Accepted for the prototype. Production architecture is governed by ADRs 0002–0010.

Use static HTML, CSS and ES modules, reserved example suffixes, no runtime dependencies, and browser-local demo state. The v0.2.0 storage format groups the simulated cart and holdings, reads supported v0.1.0 data, and persists the new state on the next write. Use relative URLs and an isolated origin.

A static prototype supports local or directory-prefix serving. It cannot enforce ownership, eligibility or payment and needs a production chain design for those duties.
