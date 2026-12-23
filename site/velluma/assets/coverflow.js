/* Velluma review coverflow — vanilla port of the "Testimonial Coverflow" idea (3D cards, drag with momentum,
   spring settle, parallax layers inside each card, progress bar + dots, keyboard, reduced-motion fallback). */
(() => {
  const root = document.getElementById('cflow'); if (!root) return;
  const stage = root.querySelector('.cf-stage'), cards = [...root.querySelectorAll('.rv-card')];
  const dots = [...root.querySelectorAll('.cf-dots button')], arrows = [...root.querySelectorAll('.cf-arrow')];
  const fill = root.querySelector('.cf-prog span'), status = document.getElementById('cf-status');
  const N = cards.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parts = cards.map(c => ({ q: c.querySelector('.cf-top'), b: c.querySelector('blockquote'), g: c.querySelector('.cf-glow'), a: c.querySelector('.cf-av') }));
  let w = 380, pos = +root.dataset.start || 0, index = Math.round(pos), vel = 0, target = pos, raf = 0, tween = null;
  root.classList.add('cf-live');

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function size() {
    const sw = stage.clientWidth;
    w = Math.min(innerWidth > 760 ? 440 : 380, sw - (innerWidth > 760 ? 40 : 64));
    cards.forEach(c => { c.style.width = w + 'px'; c.style.marginLeft = -w / 2 + 'px'; c.firstElementChild.style.minHeight = ''; });
    const h = Math.max(...cards.map(c => c.firstElementChild.offsetHeight));
    cards.forEach(c => c.firstElementChild.style.minHeight = h + 'px');
    stage.style.height = h + 24 + 'px';
    render();
  }
  function render() {
    cards.forEach((c, i) => {
      const d = i - pos, a = Math.abs(d), s = Math.sign(d);
      const x = reduce ? d * (w + 16) : s * Math.min(a, 1) * w * 0.62 + Math.max(0, a - 1) * w * 0.3 * s;
      const ry = reduce ? 0 : clamp(d, -1.4, 1.4) * -38, sc = reduce ? 1 : 1 - Math.min(a, 2) * 0.12, z = reduce ? 0 : -Math.min(a, 2) * 120;
      c.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${ry}deg) scale(${sc})`;
      c.style.opacity = Math.max(0, 1 - a * (reduce ? 1 : 0.38));
      c.style.zIndex = 100 - Math.round(a * 10);
      c.style.filter = reduce || a < 0.02 ? '' : `blur(${Math.min(a, 2) * 1.6}px)`;
      if (!reduce) { const p = parts[i];
        p.b.style.transform = `translateX(${d * -26}px)`; p.q.style.transform = `translateX(${d * -12}px)`;
        p.g.style.transform = `translateX(${d * 18}px)`; p.a.style.transform = `translateX(${d * 18}px)`; }
    });
    const t = N > 1 ? clamp(pos / (N - 1), 0, 1) : 1;
    fill.style.width = t * 100 + '%';
    root.style.setProperty('--gx', 20 + t * 60 + '%');
  }
  function sync() {
    cards.forEach((c, i) => { const on = i === index; c.setAttribute('aria-hidden', on ? 'false' : 'true'); c.classList.toggle('on', on); });
    dots.forEach((d, i) => d.setAttribute('aria-current', i === index ? 'true' : 'false'));
    arrows[0].disabled = index === 0; arrows[1].disabled = index === N - 1;
    status.textContent = `Review ${index + 1} of ${N}`;
  }
  /* spring: stiffness 140, damping 17, mass 1 — same feel as the original */
  function loop(now) {
    if (tween) { const k = clamp((now - tween.t0) / 200, 0, 1); pos = tween.from + (target - tween.from) * k; if (k >= 1) tween = null; }
    else { let dt = Math.min(0.032, (now - (loop.last || now)) / 1000) || 0.016;
      for (let s = 0; s < 4; s++) { const h = dt / 4, f = -140 * (pos - target) - 17 * vel; vel += f * h; pos += vel * h; } }
    loop.last = now; render();
    if (tween || Math.abs(pos - target) > 0.0005 || Math.abs(vel) > 0.001) raf = requestAnimationFrame(loop);
    else { pos = target; vel = 0; render(); raf = 0; loop.last = 0; }
  }
  function goTo(n, v = 0) {
    index = clamp(n, 0, N - 1); target = index; sync();
    if (reduce) tween = { from: pos, t0: performance.now() }; else vel = v;
    if (!raf) { loop.last = 0; raf = requestAnimationFrame(loop); }
  }
  arrows.forEach(b => b.addEventListener('click', () => goTo(index + +b.dataset.dir)));
  dots.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
  stage.addEventListener('keydown', e => {
    const m = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: N - 1 }[e.key];
    if (m !== undefined) { e.preventDefault(); goTo(m); }
  });
  /* drag with momentum: cards follow the finger, release flings to the nearest card */
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if (e.button) return; cancelAnimationFrame(raf); raf = 0; tween = null; vel = 0;
    drag = { x: e.clientX, y: e.clientY, p: pos, hist: [[performance.now(), pos]], live: false, id: e.pointerId };
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.live) { if (Math.abs(dx) < 6) return; if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
      drag.live = true; stage.setPointerCapture(drag.id); root.classList.add('grab'); }
    pos = clamp(drag.p - dx / (w * 0.62), -0.4, N - 0.6);
    const now = performance.now(); drag.hist.push([now, pos]); while (drag.hist.length > 2 && now - drag.hist[0][0] > 90) drag.hist.shift();
    render();
  });
  const up = () => {
    if (!drag) return; const d = drag; drag = null; root.classList.remove('grab');
    if (!d.live) { if (Math.abs(pos - target) > 0.001) goTo(index); return; }
    const [t0, p0] = d.hist[0], [t1, p1] = d.hist[d.hist.length - 1], v = t1 > t0 ? (p1 - p0) / ((t1 - t0) / 1000) : 0;
    goTo(Math.round(pos + v * 0.12), v);
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  addEventListener('resize', () => requestAnimationFrame(size));
  document.fonts && document.fonts.ready.then(size);
  sync(); size();
})();
