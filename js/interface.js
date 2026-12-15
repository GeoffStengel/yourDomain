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
