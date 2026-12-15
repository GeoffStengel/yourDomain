import { describeDomain } from './domain-catalog.js';
import { byId } from './interface.js';

/* === SELF-CONTAINED ARTWORK AND METADATA START === */
const artworkPalettes = {
  cobalt: { background: '#0b1548', line: '#a685ff', accent: '#50ffee', ink: '#f9fdff' },
  gold: { background: '#231047', line: '#657fff', accent: '#ff82f4', ink: '#f9fdff' },
  terracotta: { background: '#451535', line: '#f15896', accent: '#ffda72', ink: '#fff8de' },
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
      <radialGradient id="sky"><stop stop-color="${accent}"/><stop offset=".37" stop-color="${line}"/><stop offset="1" stop-color="${background}"/></radialGradient>
      <linearGradient id="peak" x2="0" y2="1"><stop stop-color="${accent}"/><stop offset="1" stop-color="#040e2c"/></linearGradient>
      <pattern id="stars" width="113" height="87" patternUnits="userSpaceOnUse">
        <path d="M7 50h2M70 13h1M44 72h1M88 41h3" stroke="white" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="500" height="400" fill="#060e2a"/>
    <ellipse cx="250" cy="180" rx="390" ry="236" fill="url(#sky)"/>
    <rect width="500" height="255" fill="url(#stars)"/>
    <g stroke="white" fill="none">
      <path d="M250 19 371 140 250 261 129 140Z M250 45 345 140 250 235 155 140Z M20 140H480M250 0V273"/>
      <circle cx="250" cy="140" r="96" stroke-dasharray="2 5"/>
    </g>
    <path d="M250 58 312 140 250 223 188 140Z" fill="${ink}"/>
    <path d="M250 58 312 140 250 140Z" fill="${accent}"/>
    <path d="M250 223 312 140 250 140Z" fill="${background}"/>
    <path d="M250 223 188 140 250 140Z" fill="${line}"/>
    <path d="M0 200 40 162 105 221 150 194 204 243 250 263 346 199 389 228 463 159 500 194V280H0Z" fill="url(#peak)"/>
    <path d="M0 234 62 188 29 238 106 209 175 253 250 269 370 222 416 234 466 178 500 205V280H0Z" fill="#060e2a"/>
    <rect y="280" width="500" height="120" fill="#060e2a"/>
    <rect x="12" y="12" width="476" height="376" rx="22" fill="none" stroke="${line}" stroke-width="2"/>
    <text x="42" y="52" fill="${ink}" font-family="monospace" font-size="17" letter-spacing="2">YOURDOMAIN</text>
    <text fill="${ink}" font-family="system-ui, sans-serif" font-size="${nameFontSize}" font-weight="650">${nameText}</text>
    <text x="42" y="364" fill="${ink}" font-family="monospace" font-size="15" letter-spacing="1.6">ERC-721 CONCEPT</text>
    <text x="456" y="364" text-anchor="end" fill="${ink}" font-family="monospace" font-size="15" letter-spacing="1.2">${domain.suffix.toUpperCase()}</text>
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
