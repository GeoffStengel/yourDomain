// Optional local animation. No initial hidden styles or navigation delays.
export function initMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const core = document.createElement('script');
  core.src = new URL('../vendor/gsap/gsap.min.js', import.meta.url).href;
  core.integrity = 'sha384-HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc';
  core.onload = () => {
    const gsap = window.gsap;
    if (gsap?.version !== '3.13.0' || reduced.matches) return;
    const ctx = gsap.context(() => {
      const enter = (selector, distance = 3, duration = .24) => {
        const targets = [...document.querySelectorAll(selector)].filter(el => el.getClientRects().length);
        if (!targets.length || reduced.matches) return;
        gsap.from(targets.slice(0, 8), { y: distance, opacity: .86, duration, stagger: .035,
          ease: 'power2.out', clearProps: 'transform,opacity', overwrite: 'auto' });
      };
      enter('main h1, .page-banner p', 4, .3);
      enter('.extension-row, .steps > li');
      enter('.dashboard-layout, .panel.order-summary');
    });
    const hover = matchMedia('(hover: hover) and (pointer: fine)');
    const cards = document.querySelectorAll('.extension-select');
    function lift(event) {
      if (!hover.matches || reduced.matches) return;
      gsap.to(event.currentTarget, { y: event.type === 'pointerenter' ? -3 : 0, duration: .17,
        ease: 'power2.out', overwrite: true });
    }
    for (const card of cards) {
      card.addEventListener('pointerenter', lift);
      card.addEventListener('pointerleave', lift);
    }
    const changes = new MutationObserver(records => {
      for (const target of new Set(records.map(record => record.target))) {
        if (!target.getClientRects().length || reduced.matches || !target.textContent) continue;
        gsap.fromTo(target, { opacity: .86 }, { opacity: 1, duration: .2,
          ease: 'power2.out', overwrite: true, clearProps: 'opacity' });
      }
    });
    const dynamic = document.querySelectorAll('#search-results, #owned-domains, .lab-progress, #lab-notice, #checkout-status, #management-controls');
    for (const target of dynamic) changes.observe(target, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      changes.disconnect();
      ctx.revert();
      for (const target of [...cards, ...dynamic]) {
        gsap.killTweensOf(target);
        target.style.removeProperty('transform');
        target.style.removeProperty('opacity');
      }
    });
  };
  document.head.append(core);
}
