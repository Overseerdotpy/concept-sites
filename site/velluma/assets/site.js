/* Velluma site basics: page ready, floating bag once the header scrolls away */
(() => {
  const root = document.documentElement;
  if (window.name === 'velluma-phone') root.classList.add('framed');
  root.classList.add('ready');

  // anyone who has opened another page of the site has already been through the door: no intro when they go home
  if (!document.getElementById('portal')) { try { sessionStorage.setItem('velluma-intro-seen', '1'); } catch (e) {} }

  const fbag = document.querySelector('.float-cart');
  const header = document.querySelector('header.site');
  if (fbag && header && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => fbag.classList.toggle('show', !es[0].isIntersecting), { threshold: 0.05 }).observe(header);
  }
})();

/* phones: the trust strip moves down to sit between the reviews and the newsletter */
(() => {
  const strip = document.querySelector('section.trust'), reviews = document.getElementById('reviews');
  if (!strip || !reviews) return;
  const home = strip.previousElementSibling, mq = matchMedia('(max-width:760px)');
  const place = () => mq.matches ? reviews.after(strip) : home.after(strip);
  place(); mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place);
})();

/* trust strip: a constant, seamless marquee (two copies of the list glide left forever) */
(() => {
  const strip = document.querySelector('section.trust'), ul = strip && strip.querySelector('ul');
  if (!ul) return;
  const track = document.createElement('div'); track.className = 'tq-track';
  const clone = ul.cloneNode(true); clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('a,button').forEach(el => el.tabIndex = -1);
  const view = document.createElement('div'); view.className = 'tq-view';
  ul.before(view); view.append(track); track.append(ul, clone); strip.classList.add('marquee');
  const speed = () => track.style.setProperty('--tq-dur', Math.max(18, ul.scrollWidth / 42) + 's');   // about 42px a second
  speed(); addEventListener('resize', speed); document.fonts && document.fonts.ready.then(speed);
})();
