/* Velluma checkout: bag → shipping → payment → review → confirmation (concept: nothing is charged or sent) */
(() => {
  const $ = id => document.getElementById(id);
  const VEL = window.VEL;
  const money = v => '$' + v.toFixed(2).replace(/\.00$/, '');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const thumb = name => { const m = name.match(/No\. ([1-5])/); return m ? 'assets/w' + m[1] + '.webp' : 'assets/discovery.webp'; };
  const STEPS = ['bag', 'ship', 'pay', 'review'];
  const state = { step: 'bag', done: new Set(), promo: null, method: 'standard', ship: {}, pay: {} };
  const PROMOS = { WEATHER10: { label: '10% off your first order', calc: sub => Math.round(sub * 0.10 * 100) / 100 }, SET24: { label: 'Discovery Set credit', calc: sub => Math.min(24, sub) } };
  const TAX = 0.0825;

  /* ---------- totals ---------- */
  function totals() {
    const items = VEL.items(), sub = items.reduce((a, i) => a + i.p * i.q, 0);
    const disc = state.promo ? PROMOS[state.promo].calc(sub) : 0;
    const after = sub - disc;
    const shipping = !items.length ? 0 : state.method === 'express' ? 12 : after >= 60 ? 0 : 6;
    const tax = Math.round(after * TAX * 100) / 100;
    return { items, sub, disc, shipping, tax, total: Math.round((after + shipping + tax) * 100) / 100, count: items.reduce((a, i) => a + i.q, 0) };
  }

  /* ---------- order summary (sidebar) ---------- */
  function summary() {
    const t = totals();
    $('sum-items').innerHTML = t.items.map(i => `<li><span class="si-img"><img src="${thumb(i.n)}" alt=""><b>${i.q}</b></span><span class="si-t"><span>${esc(i.n)}</span><small>${esc(i.f)}</small></span><span class="si-p">${money(i.p * i.q)}</span></li>`).join('');
    $('sum-sub').textContent = money(t.sub);
    $('sum-disc-row').hidden = !t.disc; $('sum-disc').textContent = '−' + money(t.disc); $('sum-disc-l').textContent = state.promo ? 'Discount · ' + state.promo : 'Discount';
    $('sum-ship').textContent = !t.items.length ? '—' : t.shipping ? money(t.shipping) : 'Free';
    $('sum-tax').textContent = money(t.tax);
    $('sum-total').textContent = money(t.total);
    $('m-total').textContent = money(t.total);
    $('m-count').textContent = t.count + ' item' + (t.count === 1 ? '' : 's');
    const left = 60 - (t.sub - t.disc);
    $('free-note').textContent = !t.items.length ? '' : state.method === 'express' ? 'Express shipping is $12 on every order.' : left > 0 ? 'Add ' + money(left) + ' more for free standard shipping.' : 'Your order ships free.';
    $('std-price').textContent = t.sub - t.disc >= 60 ? 'Free' : '$6';
  }

  /* ---------- step 1: bag ---------- */
  function bagStep() {
    const items = VEL.items(), el = $('bag-lines');
    $('bag-empty').hidden = !!items.length; $('bag-full').hidden = !items.length;
    el.innerHTML = items.map((i, ix) => `<li data-k="${esc(i.k)}">
        <img src="${thumb(i.n)}" alt="" width="88" height="88">
        <div class="bl-t"><b>${esc(i.n)}</b><small>${esc(i.f)} · ${money(i.p)} each</small>
          <div class="bl-c"><div class="stepper sm" role="group" aria-label="Quantity for ${esc(i.n)}"><button type="button" data-d="-1" aria-label="Decrease">−</button><output>${i.q}</output><button type="button" data-d="1" aria-label="Increase">+</button></div>
          <button type="button" class="rm-l" data-rm>Remove</button></div></div>
        <div class="bl-p">${money(i.p * i.q)}</div></li>`).join('');
    /* gentle upsell: a mist without its oil can become a Pair */
    const mistOnly = items.find(i => /Water parfum/.test(i.f) && !items.some(o => o.n === i.n + ' Pair'));
    $('upsell').hidden = !mistOnly;
    if (mistOnly) { $('upsell-t').textContent = 'Make ' + mistOnly.n.replace(/^No\. \d /, '') + ' last all day'; $('upsell').dataset.k = mistOnly.k; $('upsell').dataset.n = mistOnly.n; }
  }
  $('bag-lines').addEventListener('click', e => {
    const li = e.target.closest('li[data-k]'); if (!li) return;
    const k = li.dataset.k, it = VEL.items().find(i => i.k === k); if (!it) return;
    const d = e.target.closest('[data-d]'); if (d) VEL.setQty(k, it.q + +d.dataset.d);
    if (e.target.closest('[data-rm]')) { VEL.setQty(k, 0); VEL.toast(it.n + ' removed'); }
  });
  $('upsell-btn').addEventListener('click', () => {
    const k = $('upsell').dataset.k, n = $('upsell').dataset.n, it = VEL.items().find(i => i.k === k); if (!it) return;
    VEL.setQty(k, it.q - 1); VEL.add(n + ' Pair', 'Oil 15 ml + water parfum 50 ml', 104);
  });

  /* ---------- promo ---------- */
  $('promo-form').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('promo').value.trim().toUpperCase(), msg = $('promo-msg');
    if (!v) { msg.textContent = 'Enter a code first.'; msg.className = 'fmsg err'; return; }
    if (!PROMOS[v]) { msg.textContent = '"' + v + '" isn\'t a valid code. Try WEATHER10 or SET24.'; msg.className = 'fmsg err'; $('promo').setAttribute('aria-invalid', 'true'); return; }
    state.promo = v; $('promo').removeAttribute('aria-invalid');
    msg.textContent = v + ' applied: ' + PROMOS[v].label + '.'; msg.className = 'fmsg ok';
    $('promo-rm').hidden = false; summary();
  });
  $('promo-rm').addEventListener('click', () => { state.promo = null; $('promo').value = ''; $('promo-msg').textContent = 'Code removed.'; $('promo-msg').className = 'fmsg'; $('promo-rm').hidden = true; summary(); });

  /* ---------- validation helpers ---------- */
  const RULES = {
    email: v => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) || 'Enter an email like name@example.com.',
    fname: v => !!v || 'Enter your first name.',
    lname: v => !!v || 'Enter your last name.',
    addr: v => v.length > 4 || 'Enter a street address.',
    city: v => !!v || 'Enter a city.',
    state: v => !!v || 'Choose a state.',
    zip: v => /^\d{5}(-\d{4})?$/.test(v) || 'Enter a 5-digit ZIP code.',
    phone: v => !v || v.replace(/\D/g, '').length >= 10 || 'Enter a 10-digit phone number, or leave it blank.',
    cname: v => !!v || 'Enter the name on the card.',
    cnum: v => { const d = v.replace(/\s/g, ''); return (/^\d{15,16}$/.test(d) && luhn(d)) || 'Enter a valid card number. For this demo, use 4242 4242 4242 4242.'; },
    cexp: v => { const m = v.match(/^(\d{2})\s*\/\s*(\d{2})$/); if (!m || +m[1] < 1 || +m[1] > 12) return 'Enter the expiry as MM/YY.'; const end = new Date(2000 + +m[2], +m[1], 1); return end > new Date() || 'This card has expired.'; },
    ccvc: v => /^\d{3,4}$/.test(v) || 'Enter the 3 or 4 digits on the back.'
  };
  function luhn(d) { let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; }
  function check(id) {
    const el = $(id), r = RULES[id](el.value.trim()), err = $(id + '-err');
    if (r === true) { el.removeAttribute('aria-invalid'); err.textContent = ''; return true; }
    el.setAttribute('aria-invalid', 'true'); err.textContent = r; return false;
  }
  function validate(ids, boxId) {
    const bad = ids.filter(id => !check(id));
    const box = $(boxId);
    if (!bad.length) { box.hidden = true; return true; }
    box.hidden = false;
    box.innerHTML = '<b>Please fix ' + (bad.length === 1 ? 'this' : 'these ' + bad.length) + ' before continuing:</b><ul>' + bad.map(id => `<li><a href="#${id}">${esc($(id + '-err').textContent)}</a></li>`).join('') + '</ul>';
    box.focus();
    return false;
  }
  document.querySelectorAll('.ck input, .ck select').forEach(el => {
    if (!RULES[el.id]) return;
    el.addEventListener('blur', () => { if (el.value.trim() || el.hasAttribute('aria-invalid')) check(el.id); });
    el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) check(el.id); });
  });
  document.addEventListener('click', e => { const a = e.target.closest('.errbox a'); if (a) { e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); t.focus(); t.scrollIntoView({ block: 'center' }); } });

  /* card formatting */
  $('cnum').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = d.replace(/(.{4})/g, '$1 ').trim(); $('cbrand').textContent = /^4/.test(d) ? 'Visa' : /^5[1-5]/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'Amex' : ''; });
  $('cexp').addEventListener('input', e => { let d = e.target.value.replace(/\D/g, '').slice(0, 4); if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2); e.target.value = d; });
  $('ccvc').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  $('test-card').addEventListener('click', () => { $('cnum').value = '4242 4242 4242 4242'; $('cexp').value = '12/29'; $('ccvc').value = '123'; if (!$('cname').value) $('cname').value = ($('fname').value + ' ' + $('lname').value).trim(); ['cnum', 'cexp', 'ccvc', 'cname'].forEach(id => $(id).value && check(id)); $('cbrand').textContent = 'Visa'; });
  document.querySelectorAll('input[name=method]').forEach(r => r.addEventListener('change', () => { state.method = r.value; summary(); }));

  /* ---------- step navigation ---------- */
  function go(step, focus = true) {
    state.step = step;
    STEPS.forEach((s, i) => {
      const sec = $('st-' + s), on = s === step, done = state.done.has(s) && !on;
      sec.classList.toggle('on', on); sec.classList.toggle('done', done);
      $('body-' + s).hidden = !on;
      $('recap-' + s).hidden = !done;
      const pill = document.querySelector(`.ck-steps li[data-s="${s}"]`);
      pill.classList.toggle('on', on); pill.classList.toggle('done', state.done.has(s));
      pill.querySelector('button').disabled = !(state.done.has(s) || on || STEPS.indexOf(s) <= Math.max(...[...state.done].map(x => STEPS.indexOf(x)), -1) + 1);
      if (on) pill.setAttribute('aria-current', 'step'); else pill.removeAttribute('aria-current');
    });
    if (focus) { const h = $('st-' + step).querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); $('st-' + step).scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    if (step === 'review') review();
  }
  function complete(step, next) { state.done.add(step); recap(step); go(next); }
  function recap(step) {
    const r = $('recap-' + step);
    if (step === 'bag') { const t = totals(); r.querySelector('p').textContent = t.count + ' item' + (t.count === 1 ? '' : 's') + ' · ' + money(t.sub); }
    if (step === 'ship') { const v = id => $(id).value.trim(); r.querySelector('p').innerHTML = esc(v('fname') + ' ' + v('lname')) + ' · ' + esc(v('email')) + '<br>' + esc(v('addr') + (v('addr2') ? ', ' + v('addr2') : '') + ', ' + v('city') + ', ' + v('state') + ' ' + v('zip')) + '<br>' + (state.method === 'express' ? 'Express, 1 to 2 business days' : 'Standard, 3 to 5 business days'); }
    if (step === 'pay') { const d = $('cnum').value.replace(/\s/g, ''); r.querySelector('p').textContent = ($('cbrand').textContent || 'Card') + ' ending in ' + d.slice(-4) + ' · expires ' + $('cexp').value; }
  }
  document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => go(b.dataset.edit)));
  document.querySelectorAll('.ck-steps button').forEach(b => b.addEventListener('click', () => go(b.closest('li').dataset.s)));

  $('to-ship').addEventListener('click', () => { if (!VEL.items().length) return; complete('bag', 'ship'); });
  $('ship-form').addEventListener('submit', e => { e.preventDefault(); if (validate(['email', 'fname', 'lname', 'addr', 'city', 'state', 'zip', 'phone'], 'ship-errs')) complete('ship', 'pay'); });
  $('pay-form').addEventListener('submit', e => { e.preventDefault(); if (validate(['cname', 'cnum', 'cexp', 'ccvc'], 'pay-errs')) complete('pay', 'review'); });

  /* ---------- review + place order ---------- */
  function review() {
    const t = totals();
    $('rv-items').innerHTML = t.items.map(i => `<li><img src="${thumb(i.n)}" alt=""><span><b>${esc(i.n)}</b><small>${esc(i.f)} × ${i.q}</small></span><span>${money(i.p * i.q)}</span></li>`).join('');
    $('rv-ship').innerHTML = $('recap-ship').querySelector('p').innerHTML;
    $('rv-pay').textContent = $('recap-pay').querySelector('p').textContent;
    $('place').textContent = 'Place order · ' + money(t.total);
    $('pay-fail').hidden = true;
  }
  $('place').addEventListener('click', () => {
    const btn = $('place'), d = $('cnum').value.replace(/\s/g, '');
    btn.disabled = true; btn.classList.add('busy'); btn.textContent = 'Placing order…';
    setTimeout(() => {
      btn.disabled = false; btn.classList.remove('busy');
      if (d === '4000000000000002') {           /* demo decline card */
        btn.textContent = 'Place order · ' + money(totals().total);
        const f = $('pay-fail'); f.hidden = false; f.focus();
        return;
      }
      confirm();
    }, 1400);
  });
  $('fail-edit').addEventListener('click', () => { $('pay-fail').hidden = true; state.done.delete('pay'); go('pay'); $('cnum').focus(); });

  function confirm() {
    const t = totals(), no = 'V-' + String(Math.floor(100000 + Math.random() * 900000));
    const days = state.method === 'express' ? [1, 2] : [3, 5];
    const add = n => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d; };
    const f = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    $('cf-no').textContent = no;
    $('cf-email').textContent = $('email').value.trim();
    $('cf-eta').textContent = f(add(days[0])) + ' to ' + f(add(days[1]));
    $('cf-items').innerHTML = $('rv-items').innerHTML;
    $('cf-total').textContent = money(t.total);
    $('cf-ship').innerHTML = $('rv-ship').innerHTML;
    document.body.classList.add('confirmed');
    $('flow').hidden = true; $('aside').hidden = true; $('confirm').hidden = false;
    VEL.clear();
    const h = $('confirm').querySelector('h1'); h.setAttribute('tabindex', '-1'); h.focus();
    window.scrollTo({ top: 0 });
  }

  /* mobile summary toggle */
  $('m-sum').addEventListener('click', () => { const open = $('aside').classList.toggle('open'); $('m-sum').setAttribute('aria-expanded', String(open)); $('m-sum-l').textContent = open ? 'Hide order summary' : 'Show order summary'; });

  VEL.onChange(() => { summary(); bagStep(); if (!VEL.items().length && state.step !== 'bag' && !document.body.classList.contains('confirmed')) { state.done.clear(); go('bag'); } });
  summary(); bagStep(); go('bag', false);
})();
