// Light/dark theme. Loaded in <head> so the page never flashes the wrong colors.
// Uses the saved choice, otherwise the device setting.
(function () {
  const KEY = 'songbook.theme';
  const root = document.documentElement;
  const saved = localStorage.getItem(KEY);
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const apply = (t) => {
    root.dataset.theme = t;
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = t === 'dark' ? '☀️' : '🌙';
      btn.title = t === 'dark' ? 'Light mode' : 'Dark mode';
    }
  };
  apply(saved || system);
  addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(KEY, next);
      apply(next);
    });
  });
})();
