// Shared by /now and the case studies: theme toggle and mobile menu.
(function () {
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    const label = () => {
      const dark = document.documentElement.classList.contains('dark');
      const next = dark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', next);
      btn.setAttribute('title', next);
    };
    label();
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
      label();
    });
  }

  const toggle = document.getElementById('mobile-toggle');
  const menu = document.getElementById('mobile-menu');
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.classList.toggle('hidden', !open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setMenu(false); toggle.focus(); }
    });
  }
})();
