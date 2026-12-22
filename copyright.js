/* Current website copyright range; historical creation dates are not changed. */
(() => {
  const update = () => {
    document.querySelectorAll('[data-copyright-year]').forEach(el => {
      const start = Number(el.dataset.copyrightYear);
      const current = Math.max(start, new Date().getFullYear());
      el.textContent = current === start ? String(start) : start + '–' + current;
    });
  };
  update();
  // An already-open tab also updates after midnight or when brought into focus.
  document.addEventListener('visibilitychange', update);
  window.addEventListener('focus', update);
  window.setInterval(update, 60000);
})();
