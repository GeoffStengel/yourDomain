# YourDomain visual identity

| Interface role | Midnight (default) | Fuchsia |
| --- | --- | --- |
| Page background | `#101820` | `#101820` |
| Panel background | `#1C2933` | `#1C2933` |
| Primary text | `#F2F5F6` | `#F2F5F6` |
| Secondary text | `#B1C1CB` | `#B1C1CB` |
| Borders and dividers | `#354650` | `#354650` |
| Primary button text | `#101820` | `#101820` |
| Primary accent | `#6DD9BE` | `#E879F9` |
| Highlighted surface | `#203D40` | `#33243E` |

The active accent marks primary actions, active navigation, text links and focus. Higher-contrast neutral outlines mark form and secondary button boundaries. Error and transfer warning colors have specific semantic roles. Generated NFT artwork retains its own extension-specific palette.

## Theme implementation

Shared CSS custom properties define Midnight and override the accent and highlighted surface for Fuchsia. Each static document starts with Midnight and runs a small CSP hash-authorized bootstrap before the stylesheet to restore a stored Fuchsia preference. If that bootstrap changes, update the SHA-256 source hash in every document's content security policy.

The header uses a native toggle button with an accessible name, pressed state, and inline SVG paths. The toggle stores the selection under `yourdomain-theme-preference` in local storage. Open tabs on the same origin synchronize using storage events. If storage is restricted, the selected palette still applies to the current document and Midnight is the fallback at the next navigation. Resetting demo data preserves the theme preference.

## Layout and copy

Use compact 44 px or larger controls, readable labels and one accent per active palette. Search should remain immediately available on narrow screens. Use the compact two-row header at all widths. Place branding and wallet controls above the navigation, and keep the search and facts ahead of the catalog, schedule and benefit cards. Label simulated prices, discount parameters and wallet actions explicitly. See the [UI and UX specification](UI_UX_DESIGN_SPECIFICATION.md). The three benefit cards use small inline SVG icons in the active accent.

