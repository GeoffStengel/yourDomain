# v0.3.2 UI and UX specification

The assignment's text diagram provides the reference hierarchy. The mobile-first prototype presents one ordered column for the product flow. Its reserved suffixes, ownership, wallet balance and prices are simulated. The public site uses [Midnight and Fuchsia](VISUAL_IDENTITY.md) with a persisted choice.

| Area | Behavior |
| --- | --- |
| Header | YourDomain, theme and simulated wallet in the first row. Discover, My domains and How it works in the next row. Cart remains directly accessible. |
| Search | “Find your domain.” and “One purchase. Permanent ownership.” Name, extension and Search are the first form. Search works disconnected. Below 400 px the label input gets its own row, with the extension and Search directly beneath it. |
| Fact row | Three compact facts for proposed on-chain ownership and native ETH payment, with a plainly labeled experimental optional 20% MOOP discount. |
| Catalog | One column on mobile and two when space permits, with the third reserved extension spanning the final desktop row. Buttons disclose the suffix, description and simulated one-time starting fee. Selecting a row updates the filter and focuses search. View all leads to the dedicated directory. |
| Pricing and benefits | Three length examples and an expandable experimental schedule precede three small SVG benefit cards. Receiving payments requires compatible applications. Website access requires a compatible resolver or gateway. Ownership has no renewal. |
| Checkout | The standard choice is preselected. Discount selection reveals verification controls and the zero, one or unavailable MOOP fixture. Each item shows canonical length, standard price, any savings and final registration fee. Amounts distinguish registration from simulated network gas. The ownership summary is common to both modes. |
| Management | Show the current demo owner, resolved ETH address, copy control, site record and status. Keep the editable comparison address separate from the active result. The artwork and details expand on demand. Transfer confirmation explains loss of control, record clearing and payment redirection. |
| Footer | Security, Documentation, Terms and Privacy, with the existing registration policy and fictional marketplace still accessible. |

The first header row is about 56 px tall at default sizing. Search fields use 48 px targets, most controls use at least 44 px and extension tiles have a 66 px minimum. Main content uses approximately 14 px mobile padding, 24 px at wider widths and a 1,056 px content width. Color marks actions, selection and focus. The selection checkmark and native pressed state complement the active accent. Text may wrap on small screens or when enlarged.

The main search sits directly on the page background. Accent-colored suffixes, neutral chevrons and quieter borders distinguish available choices. The selected extension has a visible checkmark. Keep focus, native controls and polite status feedback. Use local SVG and relative assets. [Browser coverage and screenshots](COMPLETION_REPORT_V0.3.2.md)

