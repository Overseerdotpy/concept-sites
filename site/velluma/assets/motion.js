/* Velluma scroll moments, all built on one idea: liquid rising.
   1. scent cards pour in from the bottom
   2. the ritual pins and tells oil -> mist -> full day, with a growing wear bar
   3. the footer wordmark fills as you reach the end (bookends the loader)
   Everything is off for reduced-motion visitors: content simply shows. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  if (!still) root.classList.add('motion');

  /* 1. cards pour in, staggered; they replay each time they come back after fully leaving the screen */
  const cards = [...document.querySelectorAll('#collection .shop-grid .card')];
  if (cards.length && !still && 'IntersectionObserver' in window) {
    const wide = innerWidth >= 900;
    cards.forEach((c, i) => c.style.setProperty('--d', wide ? (i * 0.11) + 's' : '0s'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      const c = e.target;
      if (e.intersectionRatio >= 0.06) c.classList.add('poured');   // start pouring as soon as a card peeks in
      else if (!e.isIntersecting && c.classList.contains('poured')) {
        // off screen: empty it instantly so the next visit pours again from the bottom
        c.classList.add('reset'); c.classList.remove('poured');
        void c.offsetWidth; c.classList.remove('reset');
      }
    }), { threshold: [0, 0.06] });
    cards.forEach(c => io.observe(c));
  } else cards.forEach(c => c.classList.add('poured'));

  /* 2. ritual: pinned on large screens, a simple fill elsewhere */
  const rp = document.querySelector('.ritual-pin');
  const steps = rp ? [...rp.querySelectorAll('.rp-steps li')] : [];
  const oil = document.getElementById('rp-oil'), mist = document.getElementById('rp-mist'), read = document.getElementById('rp-read');
  const READ = ['Oil alone · 5–10 hrs', 'Oil + mist · 7–12 hrs', 'The full day · up to 12 hrs'];
  const OIL = 83, MIST = 17;                       // 10 h and +2 h on a 12 h scale: No. 4, the longest-lasting scent
  let stage = -1, shownStatic = false;
  const pinned = () => !still && innerWidth >= 900 && innerHeight >= 640;
  function ritual() {
    if (!rp) return;
    rp.classList.toggle('is-pinned', pinned());
    if (!pinned()) {
      if (shownStatic) return;
      const r = rp.getBoundingClientRect();
      if (r.top < innerHeight * 0.8 || still) {
        shownStatic = true;
        steps.forEach(li => li.classList.add('on'));
        oil.style.width = OIL + '%'; mist.style.width = MIST + '%';
        read.textContent = 'Oil alone 5–10 hrs · layered 7–12 hrs';
      }
      return;
    }
    const r = rp.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, rp.offsetHeight - innerHeight));
    const st = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    oil.style.width = (OIL * clamp(p / 0.28)) + '%';
    mist.style.width = (MIST * clamp((p - 0.36) / 0.26)) + '%';
    steps.forEach((li, i) => li.classList.toggle('on', i <= st));
    if (st !== stage) { stage = st; read.textContent = READ[st]; }
  }

  /* 3. footer wordmark fills from the bottom, never drains back */
  const mega = document.querySelector('.mega-word');
  let best = still ? 1 : 0;
  function footer() {
    if (!mega) return;
    if (!still) {
      const r = mega.getBoundingClientRect();
      best = Math.max(best, clamp((innerHeight - r.top) / (r.height + innerHeight * 0.3)));
    }
    mega.style.setProperty('--fill', (best * 100).toFixed(1) + '%');
  }

  let raf = 0;
  const tick = () => { raf = 0; ritual(); footer(); };
  const queue = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  tick();
})();
