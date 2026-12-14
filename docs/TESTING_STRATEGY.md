# Testing strategy

## Current prototype

Use the [local browser smoke test](../tests/README.md) and complete a visual check at desktop and narrow viewport sizes. Verify search validation, extension selection and universal experimental tiers, cart add/remove/duplicate behavior, empty states, wallet connection and standard or optional discount modes, ETH/gas math and persistence. Confirm that public record lookup works without membership, transfers clear active records and preserve the name reservation, and reset handles legacy browser state.

Check both themes at 320, 360, 390, 430, 768, 1024 and 1440 CSS px. Verify the default palette, theme restoration before the stylesheet, page and tab persistence, and behavior with restricted storage. Check native labels, keyboard navigation, visible focus, status messages, contrast, 44 px controls and horizontal overflow. Verify the compact header navigation, relative paths and resource use. The [v0.3.1 completion report](COMPLETION_REPORT_V0.3.1.md) records the results.

Run the [local pricing and registration vectors](../tests/README.md) for exact wei, adjustable-base comparison and commitment recovery examples.

## Future protocol tests

The [security testing plan](SECURITY_TESTING_PLAN.md) defines local tools, automated contract suites, reviewer responsibilities and production gates. The [security invariants](SECURITY_INVARIANTS.md) are the requirements those tests exercise.

