/* Accessible horizontal photo / review rails: no continuous motion or hidden duplicates. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = Array.from(document.querySelectorAll('[data-strip]'));
  const rails = new Map();
  buttons.forEach(button => {
    const rail = document.getElementById(button.dataset.strip);
    if (!rail) { button.disabled = true; return; }
    if (!rails.has(rail)) rails.set(rail, []);
    rails.get(rail).push(button);
    button.addEventListener('click', () => {
      rail.scrollBy({left: Number(button.dataset.dir) * Math.max(200, rail.clientWidth * .78), behavior: reduced.matches ? 'instant' : 'smooth'});
    });
  });
  rails.forEach((controls, rail) => {
    function sync() {
      const end = Math.max(0, rail.scrollWidth - rail.clientWidth);
      controls.forEach(button => {
        button.disabled = Number(button.dataset.dir) < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= end - 2;
      });
    }
    rail.addEventListener('scroll', sync, {passive:true});
    window.addEventListener('resize', sync);
    if ('ResizeObserver' in window) new ResizeObserver(sync).observe(rail);
    sync();
  });
})();
