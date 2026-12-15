/* === SAFE DOM RENDERING START === */
export const byId = (id) => document.getElementById(id);

export function element(tagName, content, className) {
  const node = document.createElement(tagName);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

export function actionButton(label, onClick, className) {
  const button = element('button', label, className);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}
/* === SAFE DOM RENDERING END === */

/* === INTERFACE ICONS START === */
const paths = {
  cart: 'M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  wallet: 'M19 7V5a2 2 0 0 0-2-2L5 5a2 2 0 0 0-2 2v12q0 2 2 2h14q2 0 2-2V9q0-2-2-2H4m17 5h-5a2 2 0 0 0 0 4h5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  plus: 'M4 12h16M12 4v16',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  link: 'M9 15l6-6m-4-2 3-3a4.3 4.3 0 0 1 6 6l-3 3m-4 4-3 3a4.3 4.3 0 0 1-6-6l3-3',
  infinity: 'M12 12C8 5 2 5 2 12S8 19 12 12 22 5 22 12 16 19 12 12Z',
  tag: 'M3 12 13 2h8v9L11 21a2 2 0 0 1-3 0l-5-6a2 2 0 0 1 0-3ZM17 7h.1',
  coins: 'M21 6a9 3 0 1 1-18 0 9 3 0 1 1 18 0ZM3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  shield: 'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 12l3 3 5-6',
  settings: 'M3 7h9m6 0h3M3 17h3m6 0h9M18 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM12 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
};

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}

export function initIcons() {
  for (const slot of document.querySelectorAll('[data-icon]')) slot.replaceChildren(icon(slot.dataset.icon));
}
/* === INTERFACE ICONS END === */

/* === THEME TOGGLE START === */
const themePreferenceKey = 'yourdomain-theme-preference';
const themeIconPaths = {
  midnight: 'M20.5 15.2A8.9 8.9 0 0 1 8.8 3.5a9 9 0 1 0 11.7 11.7Z',
  fuchsia: 'M12 2.5 14.5 9.5 21.5 12 14.5 14.5 12 21.5 9.5 14.5 2.5 12 9.5 9.5Z',
};

export function initThemeToggle() {
  const themeToggleButton = element('button', undefined, 'button-secondary theme-toggle');
  themeToggleButton.type = 'button';
  themeToggleButton.id = 'theme-toggle-button';
  themeToggleButton.setAttribute('aria-label', 'Fuchsia theme');
  const root = document.documentElement;
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(svgNamespace, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  const symbol = document.createElementNS(svgNamespace, 'path');
  symbol.setAttribute('fill', 'none');
  symbol.setAttribute('stroke', 'currentColor');
  symbol.setAttribute('stroke-width', '2');
  symbol.setAttribute('stroke-linejoin', 'round');
  icon.append(symbol);
  themeToggleButton.append(icon);

  function applySelectedTheme(preference) {
    const selectedTheme = preference === 'fuchsia' ? 'fuchsia' : 'midnight';
    root.dataset.theme = selectedTheme;
    themeToggleButton.setAttribute('aria-pressed', String(selectedTheme === 'fuchsia'));
    themeToggleButton.title = selectedTheme === 'fuchsia' ? 'Switch to Midnight theme' : 'Switch to Fuchsia theme';
    symbol.setAttribute('d', themeIconPaths[selectedTheme]);
  }

  themeToggleButton.addEventListener('click', () => {
    const selectedTheme = root.dataset.theme === 'fuchsia' ? 'midnight' : 'fuchsia';
    applySelectedTheme(selectedTheme);
    try {
      localStorage.setItem(themePreferenceKey, selectedTheme);
    } catch {
      // The selected theme still applies to this document.
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === themePreferenceKey || event.key === null) applySelectedTheme(event.newValue);
  });
  applySelectedTheme(root.dataset.theme);
  byId('header-actions').append(themeToggleButton);
}
/* === THEME TOGGLE END === */
