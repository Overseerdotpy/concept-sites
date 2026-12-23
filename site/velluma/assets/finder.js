/* Velluma Scent Finder: four questions, a scored match, a shareable result (#result-1 … #result-5) */
(() => {
  const $ = id => document.getElementById(id);
  const D = window.FINDER_DATA;
  const stage = $('fx-stage');
  const Q = [
    { id: 'sky', q: 'Pick a sky.', sub: 'Go with the first one that pulls you in.', opts: [
      { t: 'Late-summer afternoon', d: 'Warm light through green leaves', s: { 1: 3, 4: 1 }, tint: '#3d4a22', why: 'You chose a late-summer afternoon' },
      { t: 'Sea fog rolling in', d: 'Cool, grey, salt in the air', s: { 2: 3, 3: 1 }, tint: '#33465a', why: 'You chose sea fog' },
      { t: 'The first minute of rain', d: 'Wet stone, a quiet street', s: { 3: 3, 2: 1 }, tint: '#1e2638', why: 'You chose the first minute of rain' },
      { t: 'Golden hour, cold air', d: 'Low sun, long shadows', s: { 4: 3, 1: 1 }, tint: '#5a3412', why: 'You chose golden hour' },
      { t: 'A clear spring morning', d: 'Soft light, open windows', s: { 5: 3, 2: 1 }, tint: '#5a3a46', why: 'You chose a clear spring morning' } ] },
    { id: 'when', q: 'When will you wear it most?', sub: 'Your everyday matters more than the special days.', opts: [
      { t: 'At work', d: 'Close quarters, long days', s: { 2: 2, 5: 2, 3: 1 }, why: 'it needs to work at the office' },
      { t: 'Evenings out', d: 'Dinners, dark rooms, late nights', s: { 4: 2, 3: 2 }, why: "it's for evenings" },
      { t: 'Weekends outside', d: 'Walks, markets, open air', s: { 1: 2, 2: 2 }, why: "it's for time outdoors" },
      { t: 'Every day, all day', d: 'One scent, always', s: { 3: 2, 1: 1, 5: 1 }, why: 'you want one scent for everything' } ] },
    { id: 'feel', q: 'Which do you reach for?', sub: 'Think of a candle, a soap or a meal you love.', opts: [
      { t: 'Fresh and clean', d: 'Citrus, salt, cool water', s: { 2: 3, 3: 1 }, why: 'you like fresh and clean' },
      { t: 'Green and creamy', d: 'Leaves, fig, a little milk', s: { 1: 3 }, why: 'you like green and creamy' },
      { t: 'Smoky and woody', d: 'Tea, wet wood, vetiver', s: { 3: 3, 4: 1 }, why: 'you like smoky and woody' },
      { t: 'Warm and golden', d: 'Amber, vanilla, spice', s: { 4: 3 }, why: 'you like warm and golden' },
      { t: 'Soft and floral', d: 'Petals, pepper, paper', s: { 5: 3 }, why: 'you like soft and floral' } ] },
    { id: 'wear', q: 'How should it wear?', sub: 'This decides the format, not the scent.', opts: [
      { t: 'Close, just for me', d: 'Noticed only up close', s: { 1: 1, 5: 1 }, fmt: 'oil', why: 'you want it close to the skin' },
      { t: 'A soft trail', d: 'Light, fresh, easy', s: { 2: 1, 3: 1 }, fmt: 'mist', why: 'you want a light trail' },
      { t: 'All day, no top-ups', d: 'Morning to evening', s: { 4: 1, 3: 1 }, fmt: 'pair', why: 'you want it to last all day' } ] }
  ];
  const FMT = { pair: ['The Pair', 'Oil 15 ml + water parfum 50 ml', 104, 'oil first, mist on top, for the longest wear'], mist: ['Water parfum', 'Water parfum · 50 ml', 68, 'a light, fresh mist'], oil: ['Perfume oil', 'Perfume oil · 15 ml', 48, 'warm and close to the skin'] };
  let ans = [], cur = 0;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setTint(c) { document.body.style.setProperty('--fx-tint', c); }
  function progress(i) {
    $('fx-bar').style.width = (i / Q.length * 100) + '%';
    $('fx-step').textContent = i < Q.length ? 'Question ' + (i + 1) + ' of ' + Q.length : 'Your match';
  }
  function swap(render) {
    stage.classList.add('out');
    setTimeout(() => { render(); stage.classList.remove('out'); const h = stage.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } window.scrollTo(0, 0); }, still ? 0 : 280);
  }
  function question(i) {
    cur = i;
    progress(i);
    const q = Q[i];
    $('fx-back').hidden = i === 0;
    swap(() => {
      stage.innerHTML = `<div class="fx-q"><p class="fx-k">${i + 1} / ${Q.length}</p><h1>${q.q}</h1><p class="fx-sub">${q.sub}</p>
        <div class="fx-opts n${q.opts.length}" role="group" aria-label="Answers">${q.opts.map((o, k) => `<button type="button" class="fx-opt${ans[i] === k ? ' sel' : ''}" data-k="${k}" ${o.tint ? `style="--o:${o.tint}"` : ''}><span class="fx-key" aria-hidden="true">${k + 1}</span><b>${o.t}</b><small>${o.d}</small></button>`).join('')}</div>
        <p class="fx-hint">Tip: press 1 to ${q.opts.length} on your keyboard.</p></div>`;
      stage.querySelectorAll('.fx-opt').forEach(b => {
        b.addEventListener('click', () => pick(i, +b.dataset.k));
        if (Q[i].opts[+b.dataset.k].tint) b.addEventListener('pointerenter', () => setTint(Q[i].opts[+b.dataset.k].tint));
      });
    });
  }
  function pick(i, k) {
    ans[i] = k; ans.length = i + 1;
    const b = stage.querySelector(`.fx-opt[data-k="${k}"]`); if (b) b.classList.add('sel');
    if (Q[i].opts[k].tint) setTint(Q[i].opts[k].tint);
    setTimeout(() => (i + 1 < Q.length ? question(i + 1) : result()), still ? 0 : 220);
  }
  function score() {
    const pts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ans.forEach((k, i) => { const s = Q[i].opts[k].s; for (const n in s) pts[n] += s[n]; });
    const order = Object.keys(pts).map(Number).sort((a, b) => pts[b] - pts[a] || a - b);
    const max = 3 + 2 + 3 + 1;
    const pct = n => Math.max(62, Math.min(98, Math.round(58 + pts[n] / max * 40)));
    return { best: order[0], next: order[1], pct };
  }
  function result(fromHash) {
    cur = Q.length;
    progress(Q.length);
    $('fx-back').hidden = !!fromHash;
    let best, next, pct, fmt, reasons;
    if (fromHash) { best = fromHash; next = best % 5 + 1; pct = () => 0; fmt = 'pair'; reasons = []; }
    else {
      ({ best, next, pct } = score());
      fmt = Q[3].opts[ans[3]].fmt;
      reasons = [Q[0].opts[ans[0]].why, Q[1].opts[ans[1]].why, Q[2].opts[ans[2]].why, Q[3].opts[ans[3]].why];
    }
    const s = D[best], r = D[next], F = FMT[fmt];
    setTint(s.tint);
    try { history.replaceState(null, '', '#result-' + best); } catch (e) {}
    swap(() => {
      stage.innerHTML = `<div class="fx-res">
        <div class="fx-res-img"><img src="${s.img}" alt="${s.alt}"></div>
        <div class="fx-res-t">
          <p class="fx-k">${fromHash ? 'A Velluma match' : 'Your match' + (pct(best) ? ' · ' + pct(best) + '%' : '')}</p>
          <div class="fx-no">No. ${best}</div>
          <h1>${s.name}</h1>
          <p class="fx-wx">${s.wx}.</p>
          <p class="fx-desc">${s.desc}</p>
          ${reasons.length ? `<p class="fx-why"><b>Why it fits:</b> ${reasons[0]}, ${reasons[1]}, ${reasons[2]}, and ${reasons[3]}.</p>` : ''}
          <div class="fx-fmt"><span>We'd start with</span><b>${F[0]} · $${F[2]}</b><small>${F[3]}</small></div>
          <div class="fx-cta">
            <button class="btn btn-brass" type="button" data-add="No. ${best} ${s.name}${fmt === 'pair' ? ' Pair' : ''}|${F[1]}|${F[2]}">Add ${F[0].replace(/^The /, 'the ')} · $${F[2]}</button>
            <a class="btn btn-ghost" href="product.html#no-${best}">View No. ${best}</a>
          </div>
          <p class="fx-alt">Close second: <a href="product.html#no-${next}">No. ${next} ${r.name}</a>${fromHash ? '' : ' · ' + pct(next) + '% match'}. Not sure? <a href="index.html#discovery">Try all five for $24</a>.</p>
          <div class="fx-again"><button type="button" id="fx-restart">Start over</button><button type="button" id="fx-copy">Copy link to this result</button><span id="fx-copied" role="status"></span></div>
        </div></div>`;
      $('fx-restart').onclick = restart;
      $('fx-copy').onclick = () => {
        const u = location.href;
        const done = ok => { $('fx-copied').textContent = ok ? 'Link copied.' : u; };
        try { navigator.clipboard.writeText(u).then(() => done(true), () => done(false)); } catch (e) { done(false); }
      };
    });
  }
  function restart() { ans = []; try { history.replaceState(null, '', location.pathname); } catch (e) {} setTint('#1e2638'); question(0); }
  $('fx-back').addEventListener('click', () => { if (cur > 0) question(cur - 1); });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    const n = parseInt(e.key, 10), i = cur;
    if (n && i < Q.length && stage.querySelector('.fx-q') && n <= Q[i].opts.length) pick(i, n - 1);
    if (e.key === 'Backspace' && !$('fx-back').hidden && stage.querySelector('.fx-q')) $('fx-back').click();
  });
  const m = location.hash.match(/^#result-([1-5])$/);
  if (m) result(+m[1]); else { setTint('#1e2638'); question(0); }
})();
