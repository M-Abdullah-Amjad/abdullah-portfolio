/* One animation layer. Rule: each element's transform has a single owner
   (scroll/entrance on the wrapper, pointer tilt on the child, idle float in CSS via translate/rotate). */
(() => {
'use strict';
if (window.__portfolioReady) return;
window.__portfolioReady = true;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const hasGSAP = !!(window.gsap && window.ScrollTrigger);
const motion = () => !reduceMQ.matches;

/* ---------------- Functionality (works with or without GSAP) ---------------- */
$('#year').textContent = new Date().getFullYear();

// Navigation
const nav = $('#nav'), menu = $('#menuBtn'), links = $('#navLinks'), pill = $('.nav-pill');
const navAnchors = $$('#navLinks a');
function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  document.body.classList.toggle('lock', open);
  $('main').inert = open;
  $('footer').inert = open;
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); }
});
matchMedia('(min-width: 861px)').addEventListener('change', e => e.matches && setMenu(false));

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.getAttribute('href').slice(1), target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  setMenu(false);
  const offset = target.classList.contains('tl-item') ? 100 : 0;
  const top = id === 'home' ? 0 : target.getBoundingClientRect().top + scrollY - offset;
  scrollTo({ top, behavior: motion() ? 'smooth' : 'auto' });
  history.pushState(null, '', '#' + id);
  if (!target.matches('a,button,input')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

let activeId = '';
function movePill() {
  const a = navAnchors.find(x => x.classList.contains('active'));
  pill.style.opacity = a ? 1 : 0;
  if (a) { pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`; }
}

// Scroll state: one passive listener, one frame
const progress = $('#progress'), sections = $$('main section[id]');
const tlItems = $$('.tl-item'), tlTabs = $$('.tl-tab'), tlLine = $('.tl-line i'), tlList = $('.tl-main');
let lastY = 0, queued = false, currentItem = -1;
function onFrame() {
  queued = false;
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  nav.classList.toggle('scrolled', y > 20);
  nav.classList.toggle('hidden', y > lastY && y > vh && !links.classList.contains('open') && innerWidth <= 860);
  lastY = y;

  let id = '';
  for (const s of sections) if (s.getBoundingClientRect().top <= vh * .45) id = s.id;
  if (y >= max - 2) id = 'contact';
  if (id !== activeId) {
    activeId = id;
    navAnchors.forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
    movePill();
  }

  const mark = vh * .55, box = tlList.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (mark - box.top) / box.height));
  tlLine.style.transform = `scaleY(${motion() ? p : 1})`;
  let cur = 0;
  tlItems.forEach((li, i) => {
    const passed = li.getBoundingClientRect().top < mark;
    li.classList.toggle('passed', passed);
    if (passed) cur = i;
  });
  if (cur !== currentItem) {
    currentItem = cur;
    tlItems.forEach((li, i) => li.classList.toggle('current', i === cur));
    tlTabs.forEach((t, i) => t.classList.toggle('active', i === cur));
    const side = $('.tl-side'), tab = tlTabs[cur];
    if (side.scrollWidth > side.clientWidth) side.scrollTo({ left: tab.offsetLeft - side.offsetLeft - 20 });
    // Latest year printed on the tab (e.g. "2022 — 2026" -> 2026)
    const year = tab.textContent.match(/\d{4}/g).pop(), el = $('#tlYear');
    if (el.textContent !== year) {
      el.textContent = year;
      if (hasGSAP && motion()) gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: .6, ease: 'expo.out' });
    }
  }
}
const requestFrame = () => { if (!queued) { queued = true; requestAnimationFrame(onFrame); } };
addEventListener('scroll', requestFrame, { passive: true });
addEventListener('resize', () => { requestFrame(); movePill(); }, { passive: true });
onFrame();

// Expertise doors
const doorInfo = [
  ['.NET Backend Developer', 'C#, ASP.NET Core, Entity Framework Core, SQL Server, PostgreSQL and MySQL.', ['C#', '.NET', 'ASP.NET Core', 'EF Core', 'SQL Server', 'PostgreSQL', 'MySQL']],
  ['System Integration', 'Integration delivery, client discovery, requirements analysis, implementation planning, testing and handover.', ['System Integration', 'Requirements', 'Implementation', 'Testing', 'Documentation']],
  ['API & Payment Integrations', 'REST APIs, payment platform workflows, authentication, HMAC signatures, webhook handling and Postman testing.', ['REST APIs', 'Payment APIs', 'PCI Pal', 'Webhooks', 'HMAC', 'Authentication', 'Postman']],
  ['Mobile Development', 'Cross-platform mobile application development using Flutter and Dart, with API and Firebase integrations.', ['Flutter', 'Dart', 'Firebase', 'REST APIs']],
  ['E-commerce Development', 'Project-based experience with Shopify, WooCommerce, Stripe and e-commerce application workflows.', ['Shopify', 'WooCommerce', 'Stripe', 'Laravel']]
];
const doors = $$('.door'), tech = $$('.tech');
function openDoor(i, animate) {
  const [title, text, chips] = doorInfo[i];
  $('#doorTitle').textContent = title;
  $('#doorText').textContent = text;
  $('#doorChips').replaceChildren(...chips.map(c => Object.assign(document.createElement('span'), { className: 'chip', textContent: c })));
  doors.forEach((d, n) => d.setAttribute('aria-pressed', n === i));
  // System Integration lists delivery skills rather than tools, so no tile is dimmed for it
  const names = tech.map(t => $('.tech-face span', t).textContent);
  const anyMatch = chips.some(c => names.includes(c));
  tech.forEach((t, n) => {
    const hit = chips.includes(names[n]);
    t.classList.toggle('lit', hit);
    t.classList.toggle('dim', anyMatch && !hit);
  });
  if (animate && hasGSAP && motion())
    gsap.fromTo('#doorDetail > *, #doorChips .chip', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .035, duration: .6, ease: 'expo.out', overwrite: true });
}
doors.forEach((d, i) => d.addEventListener('click', () => {
  openDoor(i, true);
  if (innerWidth <= 860) $('.skill-panel').scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'start' });
}));
openDoor(0);

// Dialogs
const projectModal = $('#projectModal'), thanksModal = $('#thanksModal');
function openModal(m) { m.showModal(); document.body.classList.add('lock'); }
$$('.modal').forEach(m => {
  m.addEventListener('close', () => document.body.classList.remove('lock'));
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.modal-close')) m.close(); });
});
$$('.pcard').forEach(card => $('.pcard-tilt', card).addEventListener('click', () => {
  if (String(getSelection()).trim()) return; // the visitor was selecting text
  const info = $('.pcard-info', card).cloneNode(true);
  $('.pcard-open', info).remove();
  $('h3', info).id = 'projectModalTitle';
  $('.modal-art', projectModal).replaceChildren($('.pcard-art svg', card).cloneNode(true));
  $('.modal-info', projectModal).replaceChildren(...info.childNodes);
  openModal(projectModal);
}));

// Ability card: click, keyboard, or horizontal drag
const card = $('#abilityCard');
let dragX = null, dragged = false;
function flip() {
  const on = card.classList.toggle('flipped');
  card.setAttribute('aria-pressed', on);
}
card.addEventListener('pointerdown', e => { dragX = e.clientX; dragged = false; });
card.addEventListener('pointerup', e => {
  if (dragX !== null && Math.abs(e.clientX - dragX) > 40) { dragged = true; flip(); }
  dragX = null;
});
card.addEventListener('click', () => { if (!dragged) flip(); dragged = false; });
card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });

// Contact form: five steps, then opens the visitor's email app
const form = $('#hireForm'), steps = $$('.form-step'), next = $('#formNext'), back = $('#formBack');
const nameIn = $('#visitorName'), mailIn = $('#visitorEmail'), errorBox = $('#formError');
let step = 0; const answers = {};
const mailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
function updateForm() {
  steps.forEach((s, i) => s.classList.toggle('active', i === step));
  $('#stepCount').textContent = String(step + 1).padStart(2, '0') + ' OF 05';
  $('#formProgress').style.width = (step + 1) * 20 + '%';
  back.disabled = step === 0;
  next.textContent = step === 4 ? 'Prepare email ↗' : 'Continue →';
  next.disabled = (step < 3 && !answers[['topic', 'context', 'timing'][step]]) ||
                  (step === 3 && !(nameIn.value.trim() && mailIn.value.trim()));
}
$$('[data-choice]').forEach(b => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    answers[b.dataset.choice] = b.dataset.value;
    $$(`[data-choice="${b.dataset.choice}"]`).forEach(x => { x.classList.toggle('selected', x === b); x.setAttribute('aria-pressed', x === b); });
    updateForm();
  });
});
[nameIn, mailIn].forEach(i => i.addEventListener('input', () => { i.classList.remove('invalid'); errorBox.textContent = ''; updateForm(); }));
back.addEventListener('click', () => { if (step) { step--; errorBox.textContent = ''; updateForm(); } });
function advance() {
  if (next.disabled) return;
  if (step === 3 && !mailOK(mailIn.value)) {
    mailIn.classList.add('invalid');
    mailIn.setAttribute('aria-invalid', 'true');
    errorBox.textContent = 'Please enter a valid email address, for example name@example.com.';
    mailIn.focus();
    return;
  }
  mailIn.removeAttribute('aria-invalid');
  if (step < 4) { step++; updateForm(); return; }
  const body = `Hello Abdullah,\n\nI'd like to connect.\n\nTopic: ${answers.topic || 'Not specified'}\nContext: ${answers.context || 'Not specified'}\nTiming: ${answers.timing || 'Not specified'}\nName: ${nameIn.value}\nEmail: ${mailIn.value}\nMessage: ${$('#visitorMessage').value || 'Not provided'}\n`;
  const href = 'mailto:abdullahamjadlhr2020@gmail.com?subject=' + encodeURIComponent('Portfolio enquiry — ' + (answers.topic || 'Hello')) + '&body=' + encodeURIComponent(body);
  $('a', thanksModal).href = href; // same prepared message if the app did not open
  openModal(thanksModal);
  location.href = href;
}
next.addEventListener('click', advance);
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); advance(); } });
updateForm();

// Pause off-screen decoration
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  $$('.pcard').forEach(el => io.observe(el));
} else $$('.pcard').forEach(el => el.classList.add('live'));

/* ---------------- Motion ---------------- */
if (!hasGSAP) return;
gsap.registerPlugin(ScrollTrigger);
if (window.SplitText) gsap.registerPlugin(SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1 });

const mm = gsap.matchMedia();
mm.add({
  motion: '(prefers-reduced-motion: no-preference)',
  wide: '(min-width: 1024px) and (min-height: 640px)',
  small: '(max-width: 860px)',
  fine: '(hover: hover) and (pointer: fine)'
}, ctx => {
  const { motion, wide, small, fine } = ctx.conditions;
  if (!motion) return;
  const cleanups = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); cleanups.push(() => el.removeEventListener(type, fn, opts)); };
  const hero = $('.hero');

  /* Horizontal project gallery (created first: its pin spacing shifts everything below) */
  const work = $('.work'), track = $('.gallery-track'), cards = $$('.pcard');
  if (wide) {
    work.classList.add('horizontal');
    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    const slide = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.work-pin', start: 'top top', end: () => '+=' + distance(), pin: true, scrub: .6,
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: s => {
          $('#galleryBar').style.transform = `scaleX(${s.progress})`;
          $('#galleryCount').textContent = String(Math.round(s.progress * (cards.length - 1)) + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
        }
      }
    });
    gsap.fromTo('.work-bg', { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.work-pin', start: 'top bottom', end: () => '+=' + (distance() + innerHeight), scrub: true } });
    cards.forEach((c, i) => {
      gsap.fromTo($('.pcard-art', c), { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
      if (i) gsap.fromTo(c, { rotationY: -18, scale: .86, opacity: .35 }, { rotationY: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left right', end: 'left 35%', scrub: true } });
      // keyboard focus brings its card into view
      on(c, 'focusin', e => {
        if (!e.target.matches(':focus-visible')) return;
        const st = slide.scrollTrigger;
        const x = c.offsetLeft - (innerWidth - c.offsetWidth) / 2;
        $('.gallery').scrollLeft = 0;
        scrollTo({ top: st.start + Math.max(0, Math.min(distance(), x)), behavior: 'instant' });
      });
    });
    cleanups.push(() => { work.classList.remove('horizontal'); });
  } else {
    cards.forEach(c => {
      gsap.from(c, { y: 70, rotationX: small ? 6 : 10, autoAlpha: 0, scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
      gsap.fromTo($('.pcard-art', c), { yPercent: 7 }, { yPercent: -7, ease: 'none', scrollTrigger: { trigger: c, scrub: true } });
    });
  }
  // masked image reveal + wire drawing for each schematic
  cards.forEach(c => {
    const st = wide ? { trigger: '.work-pin', start: 'top 70%', once: true } : { trigger: c, start: 'top 80%', once: true };
    gsap.from($('.pcard-stage', c), { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: st });
    $$('.wire:not(.planned)', c).forEach((path, i) => {
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, delay: .35 + i * .08, ease: 'power2.inOut', scrollTrigger: st });
    });
  });

  /* Hero: entrance, then a scrubbed exit while the next scene slides over it */
  const fits = () => { const ok = !small && hero.offsetHeight <= innerHeight + 2; hero.classList.toggle('stick', ok); };
  fits(); on(window, 'resize', fits, { passive: true });

  let split;
  if (window.SplitText) split = new SplitText('.hero h1 .hl', { type: 'words,chars', charsClass: 'char', aria: 'none' });
  if (split) { // one readable name for screen readers instead of single letters
    $('#heroTitle').setAttribute('aria-label', 'I build systems that work.');
    $$('.hero h1 .hl').forEach(el => el.setAttribute('aria-hidden', 'true'));
  }
  const atTop = scrollY < innerHeight * .4;
  if (atTop) {
    const intro = gsap.timeline({ defaults: { duration: 1.2 } });
    intro
      .from(split ? split.chars : '.hero h1 .hl', { yPercent: 115, rotationX: -85, autoAlpha: 0, filter: 'blur(12px)', clipPath: 'inset(0 0 100% 0)', transformOrigin: '50% 100% -30px', stagger: .032, clearProps: 'filter,clipPath' }, .1)
      .from('.nav', { y: -40, autoAlpha: 0, clearProps: 'all' }, .2)
      .from('.portrait', { clipPath: 'inset(100% 0 0 0 round 200px 200px 18px 18px)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' }, .15)
      .from('.portrait img', { scale: 1.5, duration: 1.8, clearProps: 'transform' }, .4)
      .from('.halo, .orbit', { autoAlpha: 0, scale: .4, stagger: .1, duration: 1.6, clearProps: 'scale' }, .5)
      .from('.portrait-tag, .float-note', { autoAlpha: 0, duration: .8, stagger: .15 }, 1.2)
      .from('[data-hero]', { y: 34, autoAlpha: 0, filter: 'blur(8px)', stagger: .09, clearProps: 'filter' }, .55);
  }
  const out = gsap.timeline({ scrollTrigger: { trigger: '.after-hero', start: 'top bottom', end: 'top top', scrub: true,
    onLeave: () => hero.classList.add('gone'), onEnterBack: () => hero.classList.remove('gone') } });
  cleanups.push(() => hero.classList.remove('gone', 'stick'));
  out.to('.hero h1', { yPercent: -18, scale: small ? 1 : 1.12, transformOrigin: '0 50%', opacity: .08, ease: 'none' }, 0)
     .to('.hero-visual', { yPercent: small ? -8 : 12, scale: .84, rotationY: small ? 0 : -16, opacity: .2, ease: 'none' }, 0)
     .to('.hero-bg .grid-floor', { yPercent: 30, ease: 'none' }, 0)
     .to('.scroll-hint', { autoAlpha: 0, duration: .1, ease: 'none' }, 0);

  /* Ticker: constant drift that surges with scroll speed, idle when off screen */
  const loop = gsap.to('.ticker-track', { xPercent: -50, duration: 34, ease: 'none', repeat: -1, paused: true });
  ScrollTrigger.create({ trigger: '.ticker', onToggle: s => loop.paused(!s.isActive),
    onUpdate: s => { loop.timeScale(1 + Math.min(5, Math.abs(s.getVelocity()) / 500)); gsap.to(loop, { timeScale: 1, duration: 1, overwrite: true }); } });

  /* Section headings: masked character rise; dividers draw */
  $$('[data-split]').forEach(h => {
    const big = h.classList.contains('closing');
    if (!window.SplitText) return;
    const s = new SplitText(h, { type: 'words,chars', wordsClass: 'sw', mask: 'words' });
    gsap.from(s.chars, { yPercent: 110, rotation: big ? 8 : 4, stagger: big ? .035 : .018, duration: big ? 1.4 : 1, scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });
  $$('.divider path').forEach(p => {
    gsap.fromTo(p, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: p.closest('svg'), start: 'top 95%', end: 'top 55%', scrub: true } });
  });
  $$('[data-reveal]').forEach(el => gsap.from(el, { y: 30, autoAlpha: 0, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  $$('.edu, .certs, .contact-links').forEach(group => {
    gsap.from($$('[data-reveal-card]', group), { y: 60, rotationX: -18, autoAlpha: 0, transformOrigin: '50% 0', stagger: .09, scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
  });

  /* Skills: doors swing open in sequence, tiles assemble from depth */
  gsap.from('.door-wrap', { y: 110, rotationY: small ? 0 : -38, rotationX: small ? 8 : 0, z: -160, autoAlpha: 0, stagger: .1, duration: 1.3, scrollTrigger: { trigger: '.doors', start: 'top 82%', once: true } });
  gsap.from('.tech', { y: () => gsap.utils.random(30, 90), z: -200, autoAlpha: 0, stagger: { each: .025, from: 'random' }, scrollTrigger: { trigger: '.techfield', start: 'top 85%', once: true } });
  if (!small) $$('.tech').forEach((t, i) => {
    const float = gsap.to(t, { yPercent: i % 2 ? 9 : -9, duration: 2.4 + (i % 5) * .35, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
    ScrollTrigger.create({ trigger: '.techfield', onToggle: s => float.paused(!s.isActive) });
  });

  /* Story: full-width scene opens from a rounded window */
  gsap.fromTo('.story', { clipPath: small ? 'inset(0% 3% 0% 3% round 28px)' : 'inset(0% 9% 0% 9% round 60px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'top 15%', scrub: true } });
  $$('.tl-card').forEach(c => gsap.from(c, { x: small ? 0 : 90, y: 40, rotationY: small ? 0 : -14, autoAlpha: 0, transformOrigin: '0 50%', scrollTrigger: { trigger: c, start: 'top 88%', once: true } }));

  /* About: words light up with scroll, rings counter-rotate, card turns in */
  if (window.SplitText) {
    const s = new SplitText('[data-words]', { type: 'words', wordsClass: 'word' });
    gsap.fromTo(s.words, { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '[data-words]', start: 'top 85%', end: 'bottom 50%', scrub: true } });
  }
  gsap.fromTo('.r1', { y: 160, scale: .8 }, { y: -160, scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.about', scrub: true } });
  gsap.fromTo('.r2', { y: -100, rotation: 0 }, { y: 100, rotation: 90, ease: 'none', scrollTrigger: { trigger: '.about', scrub: true } });
  gsap.fromTo('.card-float', { rotationY: -55, rotationZ: 7, y: 90 }, { rotationY: 0, rotationZ: 0, y: 0, ease: 'none', scrollTrigger: { trigger: '.ability-card-wrap', start: 'top bottom', end: 'center 55%', scrub: .5 } });

  gsap.fromTo('.edu-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.edu-wrap', start: 'top 85%', end: 'top 35%', scrub: true } });
  gsap.from('.contact-form', { y: 90, rotationX: 12, autoAlpha: 0, scrollTrigger: { trigger: '.contact-grid', start: 'top 82%', once: true } });
  gsap.from('.footer-name', { yPercent: 70, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* Hero particles (canvas), only while visible */
  const canvas = $('#particles'), g = canvas.getContext('2d');
  let w = 0, h = 0, px = 0, py = 0, visible = true;
  const dots = Array.from({ length: small ? 28 : 80 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() * .75 }));
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
  size(); on(window, 'resize', size, { passive: true });
  const draw = () => {
    if (!visible || hero.classList.contains('gone') || scrollY > innerHeight * 1.2) return;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#d5f36a';
    for (const d of dots) {
      d.y -= .00022 * d.z; if (d.y < -.02) d.y = 1.02;
      g.globalAlpha = d.z * .5;
      g.beginPath(); g.arc(d.x * w + px * d.z * 36, d.y * h + py * d.z * 36, d.z * 1.8, 0, 6.29); g.fill();
    }
  };
  gsap.ticker.add(draw);
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }); io.observe(hero);
  cleanups.push(() => { gsap.ticker.remove(draw); io.disconnect(); });

  /* Pointer: spotlight, depth, tilt, magnetism, cursor */
  if (fine) {
    const setters = $$('.hero [data-depth]').map(el => ({ d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }) }));
    const stage = $('.stage3d');
    const rx = gsap.quickTo(stage, 'rotationX', { duration: .9, ease: 'power3' }), ry = gsap.quickTo(stage, 'rotationY', { duration: .9, ease: 'power3' });
    const light = { x: 70, y: 35 };
    const lx = gsap.quickTo(light, 'x', { duration: .7, ease: 'power3', onUpdate: () => hero.style.setProperty('--mx', light.x + '%') });
    const ly = gsap.quickTo(light, 'y', { duration: .7, ease: 'power3', onUpdate: () => hero.style.setProperty('--my', light.y + '%') });
    on(hero, 'pointermove', e => {
      const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      lx(x * 100); ly(y * 100);
      px = x - .5; py = y - .5;
      setters.forEach(s => { s.x(-px * s.d * 2); s.y(-py * s.d * 2); });
      ry(px * 18); rx(-py * 14);
    }, { passive: true });
    on(hero, 'pointerleave', () => { rx(0); ry(0); });

    const tilt = (el, amount) => {
      gsap.set(el, { transformPerspective: 1100 });
      const x = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), y = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
      on(el, 'pointermove', e => {
        const r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        x((.5 - ny) * amount); y((nx - .5) * amount);
        el.style.setProperty('--gx', nx * 100 + '%'); el.style.setProperty('--gy', ny * 100 + '%');
      }, { passive: true });
      on(el, 'pointerleave', () => { x(0); y(0); });
    };
    $$('.pcard-tilt').forEach(el => tilt(el, 6));
    $$('.door-face').forEach(el => tilt(el, 14));
    $$('.tilt').forEach(el => tilt(el, 12));
    $$('.tech-face').forEach(el => tilt(el, 22));
    tilt(card, 16);

    $$('[data-magnetic]').forEach(el => {
      const x = gsap.quickTo(el, 'x', { duration: .7, ease: 'elastic.out(1,.55)' }), y = gsap.quickTo(el, 'y', { duration: .7, ease: 'elastic.out(1,.55)' });
      const clamp = gsap.utils.clamp(-10, 10);
      on(el, 'pointermove', e => {
        const r = el.getBoundingClientRect();
        x(clamp((e.clientX - r.left - r.width / 2 + gsap.getProperty(el, 'x')) * .25));
        y(clamp((e.clientY - r.top - r.height / 2 + gsap.getProperty(el, 'y')) * .3));
      }, { passive: true });
      on(el, 'pointerleave', () => { x(0); y(0); });
    });

    const ring = $('.cursor-ring'), dot = $('.cursor-dot'), label = $('span', ring);
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    const qx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), qy = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    let seen = false;
    on(window, 'pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (!seen) { seen = true; gsap.set([ring, dot], { x: e.clientX, y: e.clientY }); }
      // open dialogs sit in the browser's top layer, above the follower
      gsap.set([ring, dot], { autoAlpha: document.querySelector('dialog[open]') ? 0 : 1 });
      dx(e.clientX); dy(e.clientY); qx(e.clientX); qy(e.clientY);
    }, { passive: true });
    on(document.documentElement, 'pointerleave', () => gsap.set([ring, dot], { autoAlpha: 0 }));
    on(document, 'pointerover', e => {
      const t = e.target;
      const text = t.closest('input, textarea');
      const labelled = !text && t.closest('[data-cursor]');
      ring.classList.toggle('text', !!text);
      ring.classList.toggle('label', !!labelled);
      ring.classList.toggle('hover', !text && !labelled && !!t.closest('a, button'));
      label.textContent = labelled ? labelled.dataset.cursor : '';
    });
    cleanups.push(() => gsap.set([ring, dot], { autoAlpha: 0 }));
  }

  return () => { cleanups.forEach(fn => fn()); if (split) split.revert(); $('#heroTitle').removeAttribute('aria-label'); $$('.hero h1 .hl').forEach(el => el.removeAttribute('aria-hidden')); };
});

// Positions depend on web fonts; re-measure once they arrive, then honour a #hash in the URL
document.fonts.ready.then(() => {
  ScrollTrigger.refresh();
  movePill();
  const t = location.hash && document.getElementById(location.hash.slice(1));
  if (t && location.hash !== '#home') scrollTo({ top: t.getBoundingClientRect().top + scrollY, behavior: 'instant' });
  requestFrame();
});
})();
