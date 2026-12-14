import { describeDomain } from './domain-catalog.js';
import { byId } from './interface.js';

/* === SELF-CONTAINED ARTWORK AND METADATA START === */
const artworkPalettes = {
  cobalt: { background: '#173bc7', line: '#7090ff', accent: '#f2ce61', ink: '#fff9e9' },
  gold: { background: '#edc75c', line: '#ab762c', accent: '#1937ad', ink: '#21283a' },
  terracotta: { background: '#a83f2e', line: '#e68060', accent: '#f6d16a', ink: '#fff9e9' },
};

export function createDomainArtwork(domainName) {
  const domain = describeDomain(domainName);
  if (!domain) return null;
  const { background, line, accent, ink } = artworkPalettes[domain.theme];
  const lineBreak = Math.ceil(domain.name.length / 2);
  const nameLines = domain.name.length > 32
    ? [domain.name.slice(0, lineBreak), domain.name.slice(lineBreak)]
    : [domain.name];
  const nameFontSize = nameLines.length === 1 ? 37 : 24;
  const nameText = nameLines.map((line, index) => {
    const baseline = nameLines.length === 1 ? 319 : 302 + index * 26;
    const width = Math.min(410, line.length * nameFontSize * 0.58);
    const widthAttribute = line.length * nameFontSize > 410 ? ' textLength="' + width + '" lengthAdjust="spacingAndGlyphs"' : '';
    return '<tspan x="42" y="' + baseline + '"' + widthAttribute + '>' + line + '</tspan>';
  }).join('');
  // The validated name contains only ASCII letters, digits, periods and hyphens.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" role="img">
    <title>${domain.name} - YourDomain artwork concept</title>
    <defs>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="${line}" stroke-opacity=".34"/>
      </pattern>
      <clipPath id="frame"><rect x="21" y="21" width="458" height="358" rx="10"/></clipPath>
    </defs>
    <rect width="500" height="400" fill="${background}"/>
    <g clip-path="url(#frame)">
      <rect x="21" y="21" width="458" height="358" fill="url(#grid)"/>
      <g fill="none" stroke="${line}" stroke-width="1.15">
        <circle cx="292" cy="160" r="105"/><circle cx="292" cy="160" r="128"/><circle cx="292" cy="160" r="151"/>
        <ellipse cx="292" cy="160" rx="187" ry="70" transform="rotate(-26 292 160)"/>
        <ellipse cx="292" cy="160" rx="175" ry="52" transform="rotate(34 292 160)"/>
        <path d="M21 273h458M21 338h458M291 21v252M21 160h458"/>
      </g>
      <path d="M292 69c0 56 35 91 91 91-56 0-91 35-91 91 0-56-35-91-91-91 56 0 91-35 91-91Z" fill="${accent}"/>
      <path d="M292 115v90m-45-45h90" stroke="${background}" stroke-width="1.5"/>
      <circle cx="176" cy="91" r="5" fill="${ink}"/><circle cx="410" cy="217" r="5" fill="${accent}"/>
      <circle cx="105" cy="184" r="3" fill="${ink}"/><circle cx="407" cy="81" r="3" fill="${ink}"/>
      <path d="M49 105h20m-10-10v20M428 134h18m-9-9v18M112 243h20m-10-10v20" stroke="${ink}" stroke-width="1.4"/>
      <rect x="22" y="274" width="456" height="104" fill="${background}"/>
      <path d="M21 274h458M21 341h458" stroke="${line}"/>
    </g>
    <rect x="21" y="21" width="458" height="358" rx="10" fill="none" stroke="${line}"/>
    <text x="42" y="52" fill="${ink}" font-family="monospace" font-size="12" letter-spacing="2">YOURDOMAIN</text>
    <text fill="${ink}" font-family="system-ui, sans-serif" font-size="${nameFontSize}" font-weight="650">${nameText}</text>
    <text x="42" y="364" fill="${ink}" font-family="monospace" font-size="10" letter-spacing="1.6">ARTWORK CONCEPT</text>
    <text x="456" y="364" text-anchor="end" fill="${ink}" font-family="monospace" font-size="10" letter-spacing="1.2">${domain.suffix.toUpperCase()}</text>
  </svg>`;

  const image = 'data:image/svg+xml;base64,' + btoa(svg);
  const metadata = {
    name: domain.name,
    description: 'Local YourDomain artwork concept. This collectible has not been minted.',
    image,
    attributes: [{ trait_type: 'Extension', value: domain.suffix }],
  };
  return { image, metadata, tokenUri: 'data:application/json;base64,' + btoa(JSON.stringify(metadata)) };
}

export function initArtworkConcept() {
  const preview = byId('artwork-preview');
  if (!preview) return;
  const artwork = createDomainArtwork(preview.dataset.domainName);
  preview.src = artwork.image;
  const metadataPreview = byId('metadata-preview');
  if (metadataPreview) metadataPreview.textContent = JSON.stringify(artwork.metadata, null, 2);
  const tokenUri = byId('token-uri-preview');
  if (tokenUri) tokenUri.textContent = artwork.tokenUri;
}
/* === SELF-CONTAINED ARTWORK AND METADATA END === */
