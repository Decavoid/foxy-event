// Use the tournament palette on first visit, before CSS paints.
(function () {
  'use strict';

  const storageKey = 'retro-marathon-theme';
  let preference = null;
  let toggle = null;

  function validPreference(value) {
    return value === 'dark' || value === 'light' ? value : null;
  }

  try {
    preference = validPreference(window.localStorage.getItem(storageKey));
  } catch {
    // Storage can be unavailable in private browsing or when opened from disk.
  }

  function applyTheme() {
    const theme = preference || 'dark';
    document.documentElement.dataset.theme = theme;
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = theme === 'dark' ? '#14120f' : '#fbf5e9';
    if (toggle) {
      const t = window.RetroI18n.t;
      toggle.setAttribute('aria-pressed', String(theme === 'dark'));
      toggle.setAttribute('aria-label', t('darkTheme'));
      toggle.title = t(theme === 'dark' ? 'enableLightTheme' : 'enableDarkTheme');
    }
  }

  function bindToggle() {
    toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    toggle.hidden = false;
    applyTheme();
    toggle.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the user's choice for this page even when it cannot be saved.
      }
      applyTheme();
    });
  }

  applyTheme();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindToggle, { once: true });
  } else {
    bindToggle();
  }
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    preference = validPreference(event.newValue);
    applyTheme();
  });
  window.addEventListener('retro-languagechange', applyTheme);
})();
