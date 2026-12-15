# Catalog and pricing proposal · v0.8.6

Decision support for the owner. No activation, reservation, availability check or production price selection. The qualified catalog permits only example, test and invalid. Every production alternative needs separate approval and qualification.

## Extension shortlist

Start clearance with **.fusion**, **.robot** and **.genome**. These are short spoken words with distinct audiences and artwork that can use the existing illustration system. A three-extension pilot keeps navigation, testing and monitoring manageable. Launch fewer if any fails review. Hold back any suffix whose collisions cannot be resolved.

| Candidate | Readability, audience and longevity | Identity idea | Decision and confusion risk |
| --- | --- | --- | --- |
| .fusion | Easy to spell, broad creative or research collaborations | Two merging orbits | Pilot. Common technology and finance brand word, require clearance |
| .robot | Familiar, short, robotics projects and devices | Mechanical iris | Pilot. Avoid implying verified machine identity. Check robotics marks |
| .genome | Memorable science and biotech term with enduring use | Helix | Pilot. Narrower reach. Avoid medical endorsement and personal health records |
| .bionic | Punchy assistive technology and robotics | Articulated limb | Next wave if distinct from robot. Check product marks |
| .holo | Brief, easy to say, immersive media | Prism | Next wave after checking existing technology and blockchain brands |
| .agent | Clear, durable concept for automation and representatives | Beacon | High cross-system ambiguity and impersonation risk. Hold |
| .quantum | Recognizable but broad science label | Atomic arcs | Existing [Web3 namespace example](https://get.unstoppabledomains.com/quantum/). Avoid overlap |
| .quant | Strong finance shorthand, often confused with quantum | Price lattice | Existing industry brand associations and ambiguous abbreviations. Hold |
| .asi | Short but pronunciation and acronym meaning vary | Three stars | High AI brand overlap and speculative terminology. Hold |
| .own | Concise, broad ownership story | Key ring | Easy to confuse with an ownership claim, crowded generic term |
| .genesis | Easy origin story for founders | Emerging sun | Crowded financial and blockchain terminology. Hold |
| .nano | Very memorable scale prefix | Fine lattice | Currency and hardware brand confusion. Hold |
| .android | Familiar operating system and robotics word | No proposed mark | Exclude. [Delegated DNS TLD](https://www.iana.org/domains/root/db/android.html) and prominent brand |
| .humanoid | Legible but longer, robotics niche | Silhouette | Consider only after robot demand. Similar meaning fragments usage |
| .autonomous | Durable concept but long and error-prone | Navigation ring | Hold. Weak verbal recall and confusing agent overlap |
| .onchain | Recognizable crypto term, less clear to newcomers | Linked blocks | Existing [Web3 namespace example](https://get.unstoppabledomains.com/onchain/). Avoid overlap |

These are screening judgments. No candidate is cleared. The [DNS root](https://www.iana.org/domains/root/db) and alternative naming systems have separate authorities. Names may resolve differently in browsers and wallets. Before authorization require a documented collision and confusable review across DNS, ENS-style and other namespaces, plus counsel-led jurisdiction and class review using [WIPO resources](https://www.wipo.int/en/web/global-brand-database) and local registers. Reassess as [name collisions](https://www.icann.org/resources/pages/name-collision-2013-12-06-en) evolve. Never infer a payee by trying an alternate namespace.

Use explicit chain, registry and stable extension ID in resolver results. Never repoint, recycle or silently alias an ID. Require uniqueness of canonical suffix and ID, deterministic activation and provenance. Scale via indexed discovery, paginated cards, accessible fallback artwork, versioned manifests and independent on-chain verification. Rehearse each addition with duplicate, opening, lookup, payment and migration checks. Keep the existing visual assets intact.

## Pricing alternatives

All figures are illustrative ETH per **one-time** registration, excluding gas. One- and two-character labels stay reserved. No renewal, mandatory token or additional discount. Ownership remains permanent ERC-721 ownership under the protocol. Qualifying payers holding at least 1 MOOP at reveal get exactly 10% off when choosing the optional route. No token transfer. Use integer wei arithmetic per the contract.

| Scenario | 3 | 4 | 5 | 6 | 7 | 8–63 | Discounted 8+ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Conservative entry | .100 | .040 | .015 | .008 | .004 | .002 | .0018 |
| Balanced pilot | .250 | .100 | .0375 | .020 | .010 | .005 | .0045 |
| Premium / current lab ladder | .500 | .200 | .075 | .040 | .020 | .010 | .009 |

A single flat .005 ETH fee is simpler but makes scarce three-character names as cheap to accumulate as longer labels. Extension-specific multipliers could capture demand but complicate quoting and encourage steering. Prefer **one common length schedule** and test the balanced scenario first. The premium row matches the unchanged [qualified rate function](../protocol/src/Registrar.sol). Lower rows would require new code and requalification. All tiers use fixed ETH with no price oracle or ongoing owner repricing.

### Buyer economics

For a seven-character name the three standard fees are .004, .010 and .020 ETH. With MOOP they are .0036, .009 and .018. At a hypothetical 20 gwei effective gas price, [historical measurements](qualification-v056/results.json) of 235,713 standard and 244,509 discounted gas give the following examples.

| Seven-character example | Standard including gas | Discounted including gas |
| --- | ---: | ---: |
| Conservative | .00871426 | .00849018 |
| Balanced | .01471426 | .01389018 |
| Premium | .02471426 | .02289018 |

The [gas cost](https://ethereum.org/en/developers/docs/gas/) is units multiplied by effective gas price. For the standard example at 5, 20 and 50 gwei it is .001178565, .00471426 and .01178565 ETH. At 20 gwei it adds about 94% to a balanced 8+ fee. At 50 gwei the 8,796 additional gas in these example paths costs .0004398 ETH, exceeding the conservative 8+ discount of .0002 ETH. Present both total estimates, let users wait or choose standard and retain the fixed discount. Gas is variable, paid separately and can be lost on failures or abandoned commitments. Examples are neither quotes nor live observations.

At illustrative ETH values of $1,500, $3,000 and $6,000, .005 ETH costs $7.50, $15 and $30 before gas. The buyer bears exchange-rate risk. There is no guaranteed fiat price. A bulk buyer of 100 long names at balanced rates pays .5 ETH before gas or .45 if all qualify. Commit and reveal discourage copying but do not prevent bulk buying. Per-address restrictions are easy to evade. Avoid promising bot resistance.

### Sustainability test

Assume 10,000 registrations, 70% at 8+, 20% at seven and 10% at five characters, with 40% of each tier discounted. Balanced gross receipts are (35 + 20 + 37.5) × .96 = **88.8 ETH**. Conservative and premium produce 35.52 and 177.6 ETH under identical demand. At one tenth that sales volume all fall by 90%. These scenarios exclude operating costs, audits, taxes, volatility and any lost demand. Gas does not fund the treasury.

With zero new registrations, recurring protocol revenue is zero. Budget maintenance and incident reserves before launch, stress test low demand and allow independently operated optional hosting. Never condition ownership, resolution or portability on a hosting subscription. No model guarantees perpetual operations.
