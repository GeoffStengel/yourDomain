# Local serving and future hosting

Serve over HTTP as described in the [README](../README.md). Opening files directly can block ES module loading. The static asset set is `index.html` and the `pages/`, `policies/`, `css/`, `js/` and `data/` directories. Tests and project documents are outside the website artifact.

Relative links and modules support directory-prefix serving on GitHub Pages or IPFS. Use an origin-isolating gateway for functional local storage and suitable JavaScript and CSS MIME types. For an IPFS directory entry use a trailing slash or explicit `index.html`. On insecure non-local origins the Web Locks API may be unavailable, reducing cross-tab guarantees. Prefer HTTPS.

Future hosting requires authorization. Treat site publishing, IPFS availability, specification release and contract deployment as separate decisions.
