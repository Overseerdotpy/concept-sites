/* Velluma shared: drawers, bag (kept between pages), toast */
(() => {
  const $ = id => document.getElementById(id);
  const scrim = $('scrim');
  let openEl = null, lastFocus = null;
  function open(id) {
    close(); openEl = $(id); if (!openEl) return;
    lastFocus = document.activeElement;
    openEl.classList.add('on'); openEl.setAttribute('aria-hidden', 'false'); scrim.classList.add('on');
    document.querySelectorAll('[aria-controls="' + id + '"]').forEach(b => b.setAttribute('aria-expanded', 'true'));
    openEl.querySelector('.x').focus();
  }
  function close() {
    if (!openEl) return;
    openEl.classList.remove('on'); openEl.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[aria-controls="' + openEl.id + '"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    openEl = null; scrim.classList.remove('on'); if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open); return; }
    if (e.target.closest('[data-close]') || e.target === scrim) { close(); return; }
    if (e.target.closest('#menu a')) close();
    const a = e.target.closest('[data-add]');
    if (a) { const [n, f, p] = a.dataset.add.split('|'); add(n, f, +p, +(a.dataset.qty || 1)); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* on touch screens, product shots reveal as they scroll into view */
  if ((window.matchMedia('(hover:none)').matches || window.name === 'velluma-phone') && 'IntersectionObserver' in window) {
    const ro = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.intersectionRatio > 0.75)), { threshold: [0, 0.75, 1] });
    document.querySelectorAll('.card').forEach(c => ro.observe(c));
  }

  /* bag: saved in this browser so it follows the visitor between pages */
  const KEY = 'velluma-bag';
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY) || '[]').filter(i => i && typeof i.n === 'string' && typeof i.f === 'string' && i.p > 0 && i.q > 0); } catch (e) { bag = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} };
  const money = v => '$' + v.toFixed(0);
  function add(n, f, p, q = 1) {
    const k = n + f, it = bag.find(i => i.k === k);
    if (it) it.q += q; else bag.push({ k, n, f, p, q });
    render(); toast(n + ' added to your bag');
  }
  const listeners = [];
  function render() {
    save();
    listeners.forEach(fn => { try { fn(); } catch (e) {} });
    const list = $('bag-list'), count = bag.reduce((a, i) => a + i.q, 0), sub = bag.reduce((a, i) => a + i.q * i.p, 0);
    document.querySelectorAll('.cart .n').forEach(el => el.textContent = count);
    document.querySelectorAll('.float-cart').forEach(el => el.classList.toggle('is-empty', !count));
    document.querySelectorAll('.cart').forEach(el => el.setAttribute('aria-label', 'Bag, ' + count + ' item' + (count === 1 ? '' : 's')));
    if (!list) return;
    list.innerHTML = bag.length ? '' : '<li class="empty" style="display:block;border:0">Your bag is empty. Start with the Discovery Set and smell all five.</li>';
    bag.forEach((i, ix) => {
      const li = document.createElement('li');
      li.innerHTML = '<div><div class="bn"></div><div class="bf"></div></div><div class="bp"></div><div class="qty"><button type="button" aria-label="Decrease">−</button><span></span><button type="button" aria-label="Increase">+</button></div><button class="rm" type="button">Remove</button>';
      li.querySelector('.bn').textContent = i.n; li.querySelector('.bf').textContent = i.f;
      li.querySelector('.bp').textContent = money(i.p * i.q); li.querySelector('.qty span').textContent = i.q;
      const [d, u] = li.querySelectorAll('.qty button');
      d.onclick = () => { i.q--; if (!i.q) bag.splice(ix, 1); render(); };
      u.onclick = () => { i.q++; render(); };
      li.querySelector('.rm').onclick = () => { bag.splice(ix, 1); render(); };
      list.appendChild(li);
    });
    $('subtotal').textContent = money(sub);
    const left = 60 - sub;
    $('ship').textContent = sub === 0 ? 'Free shipping on orders over $60.' : left > 0 ? 'You are ' + money(left) + ' away from free shipping.' : 'You have free shipping.';
    $('ship-m').style.width = Math.min(100, sub / 60 * 100) + '%';
    $('checkout').disabled = !bag.length; $('checkout').style.opacity = bag.length ? 1 : .4;
  }
  let tt;
  function toast(m) { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }
  const co = $('checkout'); if (co) co.onclick = () => { if (bag.length) location.href = 'checkout.html'; };
  window.addEventListener('storage', e => { if (e.key === KEY) { try { bag = JSON.parse(e.newValue || '[]'); } catch (x) {} render(); } });
  render();
  window.VEL = {
    add, open, close, toast,
    subtotal: () => bag.reduce((a, i) => a + i.q * i.p, 0),
    items: () => bag.map(i => ({ ...i })),
    setQty: (k, q) => { const it = bag.find(i => i.k === k); if (!it) return; it.q = Math.max(0, Math.min(9, q)); bag = bag.filter(i => i.q > 0); render(); },
    clear: () => { bag = []; render(); },
    onChange: fn => { listeners.push(fn); }
  };
})();
