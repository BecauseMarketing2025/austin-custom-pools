// Austin Custom Pools: page behaviour. No framework. The two 3D pieces load only when they are needed.
const BASE = new URL('.', import.meta.url);
const V = new URL(import.meta.url).search;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Returns stop(), which takes everything down again. Used when the element is removed.
export function start(root, host = null) {
  const bye = new AbortController(), off = [], listen = (t, f, o = {}) => window.addEventListener(t, f, { signal: bye.signal, ...o });
  const $ = (s, e = root) => e.querySelector(s), $$ = (s, e = root) => [...e.querySelectorAll(s)];
  root.classList.add('js');
  const ticks = []; let queued = false;
  const tick = () => { queued = false; const y = scrollY, h = innerHeight; ticks.forEach((f) => f(y, h)); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  listen('scroll', ask, { passive: true }); listen('resize', ask, { passive: true });
  const prog = (el) => { const b = el.getBoundingClientRect(), d = b.height - innerHeight; return d > 0 ? clamp(-b.top / d) : 0; };
  const near = (el, m = 200) => { const b = el.getBoundingClientRect(); return b.bottom > -m && b.top < innerHeight + m; };

  // smooth wheel scrolling on desktop only; phones keep their own
  let lenis = null;
  if (!RM && matchMedia('(pointer:fine)').matches) {
    import('./vendor/lenis.mjs').then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: .115, wheelMultiplier: .95, prevent: (n) => n.closest?.('.mega,.drawer,dialog') });
      if (bye.signal.aborted) return lenis.destroy(); const r = (t) => { if (bye.signal.aborted) return; lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); off.push(() => lenis.destroy());
    }).catch(() => {});
  }
  const go = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }));
  root.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = a.hash.length > 1 && $(a.hash); if (!t) return;
    e.preventDefault(); closeAll(); go(t.getBoundingClientRect().top + scrollY - (t.dataset.off | 0)); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });

  // ---- header and mega menu
  const hd = $('.hd'), drawer = $('.drawer'), burger = $('.burger'); let ly = 0, open = null, tm;
  ticks.push((y) => { hd.classList.toggle('solid', y > 60); if (Math.abs(y - ly) > 6) { hd.classList.toggle('away', y > ly && y > innerHeight * .7); ly = y; } });
  const show = (id) => {
    clearTimeout(tm); open = id;
    $$('.nav>button').forEach((b) => b.setAttribute('aria-expanded', b.dataset.m === id)); $$('.mega').forEach((m) => m.classList.toggle('on', m.id === 'm-' + id));
    hd.classList.toggle('open', !!id || drawer.classList.contains('on'));
  };
  // the phone menu fills with water; the shader loads on the first touch of the button
  let liq = null, wading = null; const wade = () => (wading ||= import('./water.js' + V).then(({ liquid }) => { liq = liquid($('canvas', drawer), { reduced: RM }); if (liq) drawer.classList.add('wet'); }).catch(() => {}));
  burger.addEventListener('pointerdown', wade, { passive: true }); if (matchMedia('(max-width:1100px)').matches) setTimeout(wade, 2500);
  const menu = (v) => { wade().then(() => liq?.open(drawer.classList.contains('on'))); drawer.classList.toggle('on', v); hd.classList.toggle('dip', v); burger.setAttribute('aria-expanded', v); hd.classList.toggle('open', v); document.documentElement.style.overflow = v ? 'hidden' : ''; };
  const closeAll = () => { show(null); if (drawer.classList.contains('on')) menu(false); };
  const hover = matchMedia('(hover:hover)').matches;
  $$('.nav>button').forEach((b) => {
    b.onclick = (e) => show(open === b.dataset.m && !(hover && e.detail) ? null : b.dataset.m);
    if (hover) b.onpointerenter = () => { clearTimeout(tm); tm = setTimeout(() => show(b.dataset.m), open ? 40 : 110); };
  });
  if (hover) { hd.onpointerleave = () => { clearTimeout(tm); tm = setTimeout(() => show(null), 260); }; hd.onpointerenter = () => open && clearTimeout(tm); $$('.nav>a').forEach((a) => { a.onpointerenter = () => show(null); }); }
  hd.addEventListener('focusout', (e) => { if (open && e.relatedTarget && !hd.contains(e.relatedTarget)) show(null); });
  listen('keydown', (e) => { if (e.key === 'Escape' && (open || drawer.classList.contains('on'))) { const b = $(`.nav>button[data-m="${open}"]`) || burger; closeAll(); b.focus(); } });
  burger.onclick = () => menu(!drawer.classList.contains('on'));
  $$('.mega').forEach((m) => $$('.ml', m).forEach((a, i) => { const f = () => $$('.mv img', m).forEach((g, j) => g.classList.toggle('on', i === j)); a.onpointerenter = f; a.onfocus = f; }));

  // ---- small things: rings on buttons, reveals, lit words
  root.addEventListener('pointerenter', (e) => { const b = e.target.classList?.contains('btn') && e.target; if (!b || RM) return; const r = b.getBoundingClientRect(), i = document.createElement('i'); i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; b.append(i); setTimeout(() => i.remove(), 820); }, true);
  const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -9% 0px' });
  $$('.rv,.wipe').forEach((e) => io.observe(e));
  const Sc = $('.svc');
  if (Sc) {
    const cv = $('canvas', Sc), box = $('.slabs', Sc), sl = $$('.sl', Sc), ez = (a, b, x) => { const v = clamp((x - a) / (b - a)); return v * v * (3 - 2 * v); }; let all = false;
    $$('img[data-a]', Sc).forEach((m) => { m.src = new URL(m.dataset.a + V, BASE).href; m.loading = 'lazy'; });
    let lq = null; new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !lq) lq = import('./water.js' + V).then(({ liquid }) => liquid(cv, { reduced: RM })).catch(() => null); lq?.then((l) => l?.open(v)); }, { rootMargin: '20% 0px' }).observe(Sc);
    if (!RM) {
      Sc.classList.add('live');
      const fit = () => { const W = box.offsetWidth, H = box.offsetHeight; sl.forEach((s) => { const st = s.style; st.setProperty('--gw', W + 'px'); st.setProperty('--gh', H + 'px'); st.setProperty('--l', 7.5 - s.offsetLeft + box.offsetLeft * (s.offsetParent !== box) + 'px'); st.setProperty('--t', 7.5 - s.offsetTop + box.offsetTop * (s.offsetParent !== box) + 'px'); }); }; fit(); listen('resize', fit);
      Sc.addEventListener('focusin', () => { all = true; ask(); }); Sc.addEventListener('focusout', () => { all = false; ask(); });
      ticks.push(() => { if (!near(Sc) || innerWidth <= 900) return; const p = all ? 1 : prog(Sc), S = Sc.style; S.setProperty('--a', ez(-.12, .36, p).toFixed(4)); S.setProperty('--h', ez(.24, .4, p).toFixed(3)); S.setProperty('--j', ez(.34, .46, p).toFixed(3));
        sl.forEach((s, i) => { const f = ez(.42 + i * .055, .60 + i * .055, p); s.style.setProperty('--f', f.toFixed(4)); s.style.setProperty('--z', Math.sin(f * Math.PI).toFixed(3)); }); });
    }
  }
  const Sy = $('.oy');
  if (Sy && !RM) {
    Sy.classList.add('live'); const cut = $('.cut', Sy), bs = $$('.oyb', Sy), tg = $$('.tag', cut), bar = $$('.oyr i', Sy), k = (a, b, x) => { const v = clamp((x - a) / (b - a)); return v * v * (3 - 2 * v); };
    ticks.push(() => {
      if (!near(Sy)) return; const p = prog(Sy), i = p < .2 ? 0 : p < .46 ? 1 : p < .8 ? 2 : 3, set = (n, v) => cut.style.setProperty(n, v.toFixed(3));
      set('--c', k(.17, .33, p)); set('--r', k(.45, .66, p)); set('--w', k(.62, .77, p)); set('--l', k(.70, .79, p)); Sy.style.setProperty('--p4', k(.79, .93, p).toFixed(3));
      bs.forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('was', j < i); });
      tg.forEach((t, j) => t.classList.toggle('on', j < 2 ? p > .27 + j * .04 && p < .45 : p > .52 + (j - 2) * .1 && p < .74));
      [[0, .2], [.2, .46], [.46, .8], [.8, .96]].forEach(([a, b], j) => bar[j].style.setProperty('--f', clamp((p - a) / (b - a))));
    });
  }
  $$('.ph').forEach((e) => ticks.push(() => near(e) && e.style.setProperty('--y', clamp(-e.getBoundingClientRect().top / e.offsetHeight))));

  // ---- hero
  const H = $('.hero');
  if (H) {
    let fx = null; const tx = $('.tx', H), cue = $('.cue', H), shade = $('.shade', H), cv = $('canvas', H), im = $('.pin>img', H);
    const plain = () => { fx = null; im.src = im.dataset.src; im.classList.add('on'); }; // no WebGL: the photo on its own, zoomed with CSS
    import('./water.js' + V).then(({ aerial }) => { fx = aerial(cv, { ...JSON.parse(cv.dataset.o), src: innerWidth < 760 ? cv.dataset.s : cv.dataset.l, reduced: RM, onfail: plain }); window.__acpHero = fx; if (!fx) plain(); ask(); }).catch(plain);
    ticks.push(() => {
      if (!near(H)) return; const p = RM ? 0 : prog(H); if (fx) fx.p = p; else { im.style.scale = 1 + p * 3; im.style.opacity = 1 - clamp((p - .5) * 2.2); }
      const k = clamp(p / .32); shade.style.opacity = 1 - k; tx.style.transform = `translateY(${-k * 16}svh)`; tx.style.opacity = 1 - clamp((k - .35) / .6); tx.style.visibility = k >= 1 ? 'hidden' : ''; cue.style.opacity = 1 - k * 4;
    });
  }

  // ---- film
  const F = $('.film');
  if (F) {
    const v = $('video', F); new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!v.src) { v.src = innerWidth < 760 ? v.dataset.s : v.dataset.l; v.onloadedmetadata = () => { v.currentTime = 1.6; }; } if (!RM) v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '60% 0px' }).observe(F);
    v.ontimeupdate = () => { if (v.currentTime > 21.2) v.currentTime = 1.6; }; // the first and last second are a logo card
    ticks.push(() => { if (!near(F)) return; const b = F.getBoundingClientRect(), p = clamp((innerHeight * .35 - b.top) / (b.height - innerHeight * .9)); F.style.setProperty('--p', clamp(p / .68)); F.style.setProperty('--q', clamp((p - .62) / .2)); });
  }

  // ---- the build
  const B = $('.build');
  if (B) {
    let S = null, loading = false, cur = -1; const beats = $$('.beat', B), rail = $$('.rail button', B), cv = $('canvas', B), n = beats.length;
    const load = () => { if (loading) return; loading = true; import('./build3d.js' + V).then((m) => { S = m.build(cv); window.__acpBuild = S; ask(); }).catch((e) => console.warn('3D build not available', e)); };
    ticks.push(() => {
      if (!near(B, innerHeight * 1.5)) { if (S) S.live = false; return; } load();
      const p = prog(B), P = clamp(p * 1.03 * n, 0, n), i = Math.min(n - 1, Math.floor(P));
      if (S) { S.live = near(B, 0); S.p = P; }
      if (i !== cur) { cur = i; beats.forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('was', j < i); }); rail.forEach((r, j) => r.setAttribute('aria-current', j === i ? 'step' : 'false')); }
      rail.forEach((r, j) => r.style.setProperty('--f', clamp(P - j)));
    });
    rail.forEach((r, j) => { r.onclick = () => go(B.offsetTop + absTop(B.offsetParent) + (B.offsetHeight - innerHeight) * ((j + .82) / n / 1.03)); });
  }
  function absTop(e) { return e ? e.getBoundingClientRect().top + scrollY : 0; }

  // ---- projects slide sideways as you scroll (a swipe row on phones)
  const J = $('.proj');
  if (J) {
    const t = $('.track', J), cards = $$('.card', J); let over = 0;
    const fit = () => { over = innerWidth > 900 ? Math.max(0, t.scrollWidth - root.clientWidth) : 0; J.style.height = over ? `calc(100svh + ${over}px)` : ''; }; fit(); listen('resize', fit); setTimeout(fit, 900);
    ticks.push(() => { if (!over || !near(J)) return; t.style.transform = `translate3d(${-over * prog(J)}px,0,0)`; cards.forEach((c) => { const b = c.getBoundingClientRect(); c.style.setProperty('--x', clamp((b.left + b.width / 2) / innerWidth * 2 - 1, -1, 1)); }); });
  }

  // ---- project stories: one pinned screen, one canvas, a ripple between photos
  const Y = $('.tales');
  if (Y && !RM) {
    const figs = $$('figure', Y), n = figs.length, hs = $$('.tale>h1,.tale>h2', Y), of = figs.map((f) => hs.indexOf($('h1,h2', f.closest('.tale')))), cv = $('canvas', Y), pin = $('.pin', Y), hud = $('.hud', Y), rail = $$('.rail button', Y);
    const ti = $('.ti', hud), ca = $('.ca', hud), caps = figs.map((f) => $('figcaption', f)); hs.forEach((e) => ti.append(e)); caps.forEach((e) => ca.append(e)); Y.classList.add('live'); Y.style.setProperty('--n', n);
    let S = null, cur = -1; const first = rail.map((_, j) => of.indexOf(j + 1)), many = rail.map((_, j) => of.filter((x) => x === j + 1).length);
    const plain = () => { Y.classList.add('flat'); figs.forEach((f) => { $('img', f).loading = 'eager'; }); };
    import('./water.js' + V).then(({ stories }) => { S = bye.signal.aborted ? null : stories(cv, figs.map((f) => JSON.parse(f.dataset.o))); window.__acpTales = S; if (!S) return plain(); off.push(() => S.stop()); ask(); }).catch(plain);
    ticks.push(() => {
      if (!near(Y, innerHeight)) return; const p = prog(Y) * (n - .45), i = Math.min(n - 1, Math.floor(p + .2)); if (S) S.p = p;
      if (i !== cur) { cur = i; figs.forEach((f, j) => f.classList.toggle('on', j === i)); caps.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('was', j < i); }); hs.forEach((h, j) => { h.classList.toggle('on', j === of[i]); h.classList.toggle('was', j < of[i]); }); rail.forEach((r, j) => r.setAttribute('aria-current', j + 1 === of[i] ? 'step' : 'false')); }
      rail.forEach((r, j) => r.style.setProperty('--f', clamp((p + .2 - first[j]) / many[j])));
    });
    rail.forEach((r, j) => { r.onclick = () => go(absTop(Y) + (Y.offsetHeight - innerHeight) * (first[j] + .12) / (n - .45)); });
  }

  // ---- before and after
  $$('.cmp').forEach((c) => {
    const r = $('input', c); r.oninput = () => c.style.setProperty('--c', r.value + '%');
    const im = $$('img', c); $$('button', c.parentElement).forEach((b, i, all) => { b.onclick = () => { all.forEach((x) => x.setAttribute('aria-pressed', x === b)); im[0].src = b.dataset.b; im[1].src = b.dataset.a; r.value = 50; r.oninput(); }; });
    if (!RM) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); let stop = false; r.addEventListener('pointerdown', () => { stop = true; }); const f = (t) => { const k = (t - t0) / 2200; if (stop) return; c.style.setProperty('--c', 50 + Math.sin(k * Math.PI * 2) * 26 * (1 - k) + '%'); if (k < 1) requestAnimationFrame(f); else c.style.setProperty('--c', '50%'); }; requestAnimationFrame(f); }, { threshold: .6 }).observe(c);
  });

  // ---- light switch
  $$('.night').forEach((n) => {
    const s = $('.sw', n), cv = $('canvas', n), led = $('.led', n), dots = $$('button', led); let touched = false, fx = null, timer = 0;
    const set = (v) => { n.classList.toggle('on', v); s.setAttribute('aria-pressed', v); if (!fx) return; fx.on = v; clearTimeout(timer); if (v) timer = setTimeout(() => led.classList.add('on'), RM ? 0 : 4600); else led.classList.remove('on'); };
    s.onclick = () => { touched = true; set(!n.classList.contains('on')); };
    dots.forEach((b) => { b.onclick = () => { dots.forEach((x) => x.setAttribute('aria-pressed', x === b)); fx?.color(b.dataset.c ? b.dataset.c.split(',').map(Number) : null); }; });
    const load = new Promise((ok) => { new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); import('./water.js' + V).then(({ lights }) => {
      fx = lights(cv, { src: innerWidth < 760 ? cv.dataset.m : cv.dataset.src, mask: new URL('lights.webp' + V, import.meta.url).href, reduced: RM, onready: () => { cv.classList.add('on'); led.hidden = false; if (n.classList.contains('on')) set(true); ok(); }, onfail: () => { fx = null; ok(); } });
      window.__acpLights = fx; if (!fx) ok(); }).catch(ok); }, { rootMargin: '90% 0px' }).observe(n); });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load.then(() => setTimeout(() => touched || set(true), 1100)); } }, { threshold: .55 }).observe(n);
  });

  // ---- reviews
  $$('.revs').forEach((e) => { const q = $$('blockquote', e); let i = 0; const s = (d) => { q[i].classList.remove('on'); i = (i + d + q.length) % q.length; q[i].classList.add('on'); }; const [a, b] = $$('.ar button', e); a.onclick = () => s(-1); b.onclick = () => s(1); });

  // ---- loan calculator
  $$('.calc').forEach((c) => {
    const [amt, yr, rt] = $$('.rg', c), o = $$('output', c), pay = $('.pay b', c), usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const f = () => { [amt, yr, rt].forEach((r) => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%')); const i = rt.value / 1200, n = yr.value * 12; o[0].value = usd(amt.value); o[1].value = yr.value + ' years'; o[2].value = (+rt.value).toFixed(2) + '%'; pay.textContent = usd(i ? amt.value * i / (1 - Math.pow(1 + i, -n)) : amt.value / n); };
    [amt, yr, rt].forEach((r) => { r.oninput = f; }); f();
  });

  // ---- Pool School. On Home the water clears as you scroll; on the page the sliders change it.
  const tank = (e, first) => { const cv = $('canvas', e); let L = null, v = first; import('./water.js' + V).then(({ lab }) => { L = lab(cv, { reduced: RM }); L?.set(v); }).catch(() => {}); return (n) => { v = n; if (L) L.set(n); const f = n.green > .4 ? '#3c5a20' : n.cloud > .4 ? '#9db5ba' : ''; if (e.dataset.f !== f) { e.dataset.f = f; e.style.backgroundColor = f; } }; };
  const Cl = $('.clear');
  if (Cl) { let set = null; ticks.push((y, h) => { if (!near(Cl, h)) return; const p = RM ? 1 : prog(Cl), g = 1 - clamp((p - .08) / .62); (set ||= tank(Cl, { green: 1, cloud: 0 }))({ green: g, cloud: 0 }); Cl.classList.toggle('ok', p > .3); }); }
  const Lb = $('.lab');
  if (Lb) {
    const [cl, ph, ta] = $$('.rg', Lb), o = $$('output', Lb), h3 = $('.vd h3', Lb), out = $('.vd div', Lb), pre = $$('.pre button', Lb), set = tank(Lb, { green: 0, cloud: 0, pale: 0 });
    const f = () => {
      const c = +cl.value, p = +ph.value, a = +ta.value, no = []; [cl, ph, ta].forEach((r) => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%')); o[0].value = c + ' ppm'; o[1].value = p.toFixed(1); o[2].value = a + ' ppm';
      if (c < 1) no.push(['Algae is moving in.', 'There\u2019s almost no chlorine, so stay out. Add chlorine as the label says, keep the pump running and brush the walls.']); else if (c < 2) no.push(['Running low on chlorine.', 'Bring it up to at least 2 ppm before anyone swims.']);
      if (p > 7.8) no.push(['Chlorine is losing its punch.', 'High pH weakens chlorine and leaves scale on the tile. Bring it down with a pH reducer, a little at a time.']); else if (p > 7.6) no.push(['pH is creeping up.', 'A small dose of pH reducer brings it back under 7.6.']);
      if (p < 7) no.push(['This water stings.', 'It\u2019s acidic, which bothers eyes and eats at metal and the finish. Raise the pH before anyone swims.']); else if (p < 7.2) no.push(['pH is a little low.', 'Bring it up to at least 7.2.']);
      if (c > 5) no.push(['Too much chlorine.', 'Stop adding it and let it come down. Test again before anyone swims.']); else if (c > 3) no.push(['Chlorine is a little high.', 'Skip the next dose and test again tomorrow.']);
      if (a < 70) no.push(['The pH won\u2019t hold still.', 'Low alkalinity lets it swing. Raise it with an alkalinity increaser.']); else if (a > 100) no.push(['Alkalinity is high.', 'High alkalinity pushes the pH up and can cloud the water. Bring it down slowly.']);
      const t = no.length ? no[0][0] : 'That\u2019s the water you want.', b = no.length ? no.map((n) => n[1]) : ['Everything is in range. Keep testing so it stays that way.']; if (h3.textContent !== t) h3.textContent = t; const key = b.join('|'); if (out.dataset.k !== key) { out.dataset.k = key; out.replaceChildren(...b.map((x) => Object.assign(document.createElement('p'), { textContent: x }))); } Lb.classList.toggle('ok', !no.length);
      pre.forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === [c, p, a].join())); set({ green: clamp((1.8 - c) / 1.8), cloud: clamp(Math.max((p - 7.6) / .7, (a - 110) / 90)) * .95, pale: clamp(Math.max((c - 3) / 6, (7.1 - p) / .5)) });
    };
    [cl, ph, ta].forEach((r) => { r.oninput = f; }); pre.forEach((b) => { b.onclick = () => { [cl.value, ph.value, ta.value] = b.dataset.v.split(','); f(); }; }); f();
  }
  // ---- blog opening: scroll and each story rises over the last like water filling a pool
  const Fd = $('.flood');
  if (Fd && !RM) {
    const fl = $$('.fsl', Fd), wl = $$('.surf path', Fd), N = 64; let on = false, raf = 0, last = 0; Fd.classList.add('live'); $$('img', Fd).forEach((m) => { m.loading = 'eager'; });
    const edge = (y, t, a) => Array.from({ length: N + 1 }, (_, i) => [i / N * 100, y + a * (Math.sin(i * .27 + t * 1.7) + .55 * Math.sin(i * .49 - t * 2.3))]);
    const draw = (now) => {
      raf = 0; const p = prog(Fd) * fl.length, t = now / 1000; let wave = null;
      fl.forEach((f, i) => { if (!i) return; const k = clamp((p - i + .55) / .85); if (k <= 0 || k >= 1) { f.style.clipPath = k >= 1 ? 'none' : ''; return; } const e = 1 - (1 - k) ** 1.6, w = edge(107 - e * 120, t, 1.5); f.style.clipPath = `polygon(${w.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join()},100% 101%,0 101%)`; wave = w; });
      const line = (w, d, g) => 'M' + w.map(([x, y]) => `${x.toFixed(2)} ${(y - g).toFixed(2)}`).join('L') + 'L' + [...w].reverse().map(([x, y], i) => `${x.toFixed(2)} ${(y + d + Math.sin(i * .35 + t * 2) * d * .4).toFixed(2)}`).join('L') + 'Z';
      wl[0].setAttribute('d', wave ? line(wave, 3.4, .2) : ''); wl[1].setAttribute('d', wave ? line(wave, .35, .2) : '');
      if (wave && on) raf = requestAnimationFrame(draw); // keep the surface moving while a story is part way up
    };
    const go = () => { raf ||= requestAnimationFrame(draw); }; ticks.push(() => { if (near(Fd)) go(); });
    const o = new IntersectionObserver(([x]) => { on = x.isIntersecting; if (on) go(); }); o.observe(Fd); off.push(() => { o.disconnect(); on = false; cancelAnimationFrame(raf); });
    fl.forEach((f, i) => f.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) scrollTo({ top: scrollY + Fd.getBoundingClientRect().top + (Fd.offsetHeight - innerHeight) * Math.min(1, (i + .35) / fl.length) }); }));
  }
  // ---- article drawings: they move only while on screen
  $$('.il').forEach((F) => {
    const o = new IntersectionObserver(([x]) => F.classList.toggle('in', x.isIntersecting), { threshold: .15 }); o.observe(F); off.push(() => o.disconnect());
    const bs = $$('.tb2 button', F), ps = $$('.tg p', F); bs.forEach((b, i) => { b.onclick = () => { F.classList.toggle('b', i === 1); bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); ps.forEach((x, j) => x.classList.toggle('on', i === j)); }; });
    const r = $('.rg input', F); if (!r) return; const say = $('.say', F), gd = $$('.gd', F), T = [say.textContent, 'In between is where you want it. Steady moisture keeps the ground, and your deck, still.', 'When clay soaks up water it swells, lifts the deck and pushes on the shell from the sides and below.'];
    const set = () => { const w = r.value / 100, d = (.5 - w) * 34, s = T[w < .34 ? 0 : w < .67 ? 1 : 2]; F.style.setProperty('--w', w); gd.forEach((g) => g.setAttribute('d', `M0 ${100 + d * .55}Q110 ${100 + d * 1.1} 222 100H538Q650 ${100 + d * 1.1} 760 ${100 + d * .55}V380H0Z`)); if (say.textContent !== s) say.textContent = s; }; r.oninput = set; set();
  });
  // ---- article: a line of water fills beside the text as you read, and the contents list keeps your place
  const Ar = $('.ab');
  if (Ar && $('.gg')) { const g = $('.gg i'), hs = $$('h2[id]', Ar), ls = $$('.toc a'); let at = -2; ticks.push((y, h) => { const b = Ar.getBoundingClientRect(); g.style.setProperty('--rd', clamp((h * .6 - b.top) / b.height).toFixed(4)); let n = -1; hs.forEach((e, i) => { if (e.getBoundingClientRect().top < h * .35) n = i; }); if (n !== at) { at = n; ls.forEach((a, i) => (i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); } }); }
  const Vs = $('.vt'); // the winning column is a pool; each row lights up as it arrives
  if (Vs) { let on = false; const rows = $$('tbody tr', Vs); ticks.push((y, h) => { if (!near(Vs, h)) return; if (!on && innerWidth > 900) { on = true; tank(Vs, { green: 0, cloud: 0, pale: 0 }); } rows.forEach((r) => { if (r.getBoundingClientRect().top < h * .84) r.classList.add('in'); }); }); }
  const Td = $('.todo');
  if (Td) {
    const bx = $$('input', Td), ring = $('.ring'), num = $('b', ring), msg = $('.done'), d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); const wk = [d.getFullYear(), d.getMonth(), d.getDate()].join('-'); let on = [];
    try { const m = JSON.parse(localStorage.acpWeek); if (m.wk === wk) on = m.on; } catch {} bx.forEach((b, i) => { b.checked = on.includes(i); });
    const f = () => { on = bx.flatMap((b, i) => (b.checked ? [i] : [])); try { localStorage.acpWeek = JSON.stringify({ wk, on }); } catch {} ring.style.setProperty('--p', on.length / bx.length); num.textContent = `${on.length} of ${bx.length}`; msg.textContent = on.length === bx.length ? 'All done. Go swim.' : ''; }; bx.forEach((b) => { b.onchange = f; }); f();
  }

  // ---- social: the word that changes, and two rows of posts that slide against each other
  $$('.rot').forEach((e) => { const w = e.dataset.words.split('|'); let i = 0; if (!RM) { const iv = setInterval(() => { if (document.hidden || !near(e)) return; e.classList.add('sw'); setTimeout(() => { i = (i + 1) % w.length; e.textContent = w[i]; e.classList.remove('sw'); }, 380); }, 2600); off.push(() => clearInterval(iv)); } });
  $$('.dr').forEach((e) => { const d = +e.dataset.dir; ticks.push((y, h) => { if (RM || innerWidth <= 900) { e.style.transform = ''; return; } if (!near(e)) return; const b = e.getBoundingClientRect(), k = clamp((h - b.top) / (h + b.height)), o = Math.max(0, e.scrollWidth - root.clientWidth); e.style.transform = `translate3d(${-o * (d < 0 ? k : 1 - k)}px,0,0)`; }); });

  // ---- presentation: slides stack as you scroll; arrow keys and the buttons move one at a time
  const K = $('.deck');
  if (K) {
    const sl = [...$$('.slide', K), $('.quote')], bar = $('.dk'), num = $('span', bar), full = $('.df', bar); let at = 0;
    const tops = () => { let y = absTop(K); return sl.map((s) => { const t = y; y += s.offsetHeight; return t; }); }; // measured by height, because a pinned slide reports where it is stuck
    ticks.push((y, h) => { const t = tops(); at = t.reduce((n, v, i) => (y + h * .5 >= v ? i : n), 0); const s = `${at + 1} of ${sl.length}`; if (num.textContent !== s) num.textContent = s; bar.classList.toggle('off', y > t[t.length - 1] + h * .6); });
    const pin = () => sl.slice(0, -1).forEach((s) => { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; }); pin(); listen('resize', pin); listen('load', pin); // a slide taller than the screen scrolls to its end before it pins
    const to = (d) => { const t = tops(); go(t[clamp(at + d, 0, sl.length - 1)]); };
    $('.dp', bar).onclick = () => to(-1); $('.dn', bar).onclick = () => to(1);
    if (document.documentElement.requestFullscreen) { full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'Exit' : 'Full screen'; }, { signal: bye.signal }); } else full.remove();
    listen('keydown', (e) => { if (!$('.lb').hidden || e.target.closest?.('input,textarea,select') || e.altKey || e.metaKey || e.ctrlKey) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); to(d); } });
  }

  // ---- photo viewer
  const lb = $('.lb'), shots = $$('[data-full]');
  if (shots.length) {
    const im = $('img', lb); let i = 0, back;
    const s = (n) => { i = (n + shots.length) % shots.length; im.src = shots[i].dataset.full; im.alt = shots[i].dataset.alt || ''; };
    shots.forEach((b, n) => { b.onclick = () => { back = b; s(n); lb.hidden = false; $('.x', lb).focus(); lenis?.stop(); }; });
    const x = () => { lb.hidden = true; back?.focus(); lenis?.start(); }; $('.x', lb).onclick = x; $('.pv', lb).onclick = () => s(i - 1); $('.nxr', lb).onclick = () => s(i + 1); lb.onclick = (e) => { if (e.target === lb) x(); };
    listen('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') x(); if (e.key === 'ArrowLeft') s(i - 1); if (e.key === 'ArrowRight') s(i + 1); if (e.key === 'Tab') { const b = $$('button', lb), k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? 2 : 1)) % 3].focus(); } });
  }
  $$('[data-dialog]').forEach((b) => { b.onclick = () => $('#' + b.dataset.dialog).showModal(); });

  // ---- water between the pages. Each page is a real page load in Wix, so the wave covers this one and the next one opens it again.
  const sea = () => import('./water.js' + V).then(({ wash }) => { const w = wash(RM); w.logo($('.hd .logo img')?.src); return w; }), here = location.pathname;
  const early = (e) => { const a = e.target.closest?.('a[href]'); if (a && host?.fetchPage && a.origin === location.origin && a.pathname !== here && !a.target) host.fetchPage(a.pathname); };
  root.addEventListener('pointerover', early, { passive: true }); root.addEventListener('pointerdown', early, { passive: true });
  if (HTMLScriptElement.supports?.('speculationrules') && !$('script[type=speculationrules]', document)) document.head.append(Object.assign(document.createElement('script'), { type: 'speculationrules', textContent: '{"prefetch":[{"source":"document","where":{"selector_matches":".acp a[href]:not([target])"},"eagerness":"moderate"}]}' })); // the browser fetches a page when you point at its link
  listen('click', async (e) => { // caught at the window, because Wix also acts on links it sees
    const a = e.target.closest?.('a[href]'); if (!a || !root.contains(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || !/^http/.test(a.protocol) || RM) return;
    if (a.pathname === here) { if (!a.hash) { e.preventDefault(); e.stopImmediatePropagation(); closeAll(); go(0); } return; }
    e.preventDefault(); e.stopImmediatePropagation(); const url = a.href;
    try { await (await sea()).cover(e.detail ? e.clientX / innerWidth : .5, e.detail ? e.clientY / innerHeight : .5); sessionStorage.acpWet = Date.now(); } catch {} location.href = url;
  }, { capture: true });
  let wet = 0; try { wet = +sessionStorage.acpWet || 0; sessionStorage.removeItem('acpWet'); } catch {}
  const seen = () => { root.style.visibility = ''; }; if (Date.now() - wet < 15000) { root.style.visibility = 'hidden'; setTimeout(seen, 2500); sea().then(async (w) => { w.fill(); requestAnimationFrame(() => requestAnimationFrame(seen)); const im = $('main>:first-child img[src]'); await Promise.race([im ? im.decode().catch(() => {}) : 0, new Promise((r) => setTimeout(r, 1200))]); setTimeout(() => w.open(), 160); }).catch(seen); }

  // ---- Home: finished designs, each one opening over the last like a drop in the water
  $$('img[data-ph]').forEach((m) => { m.loading = 'lazy'; const b = m.closest('[data-full]'); if (b) b.dataset.full = new URL(b.dataset.full + V, BASE).href; m.src = new URL((b || m.closest('.mv') || innerWidth < 500 ? m.dataset.a.replace('.', '-s.') : m.dataset.a) + V, BASE).href; }); // photos kept on GitHub, not in the Wix library
  $$('.dzh').forEach((e) => { const im = $$('.dim img', e); let i = 0, z = 2, vis = false, t = 0; const load = (n) => { const g = im[n]; if (!g.src) g.src = new URL((innerWidth < 760 ? g.dataset.a.replace('.', 'm.') : g.dataset.a) + V, BASE).href; return g.decode().catch(() => {}); };
    const next = () => { if (!vis || bye.signal.aborted) return; const n = (i + 1) % im.length; load(n).then(() => { if (!vis) return; const g = im[n]; g.style.zIndex = z++; if (g.animate) g.animate([{ clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(120% at 50% 62%)' }], { duration: 1500, easing: 'cubic-bezier(.6,0,.2,1)' }); i = n; }); };
    const o = new IntersectionObserver(([x]) => { vis = x.isIntersecting; clearInterval(t); if (vis) { load(0); if (!RM) { load(1); t = setInterval(next, 3400); } } }, { rootMargin: '30% 0px' }); o.observe(e); off.push(() => { o.disconnect(); clearInterval(t); }); });

  // ---- Design your pool
  let mine = null; const Dz = $('.dz');
  if (Dz) {
    const FT = { rect: [33, 16], free: [34, 18], ell: [33, 22], lap: [41, 10] }, K = { s: .84, m: 1, l: 1.15 }, inp = $$('input', Dz), cv = $('canvas', Dz), stage = $('.dst', Dz), wide = () => innerWidth > 900;
    const name = (k, v) => { const x = inp.find((n) => n.name === 'dz-' + k && n.value === v); return x ? $('span', x.closest('label')).textContent : ''; };
    const read = () => { const s = {}; inp.forEach((x) => { const k = x.name.slice(3); if (x.type === 'checkbox') s[x.value] = x.checked; else if (x.checked) s[k] = x.value; }); s.night = s.night === '1'; return s; };
    const write = (s) => { inp.forEach((x) => { const k = x.name.slice(3); x.checked = x.type === 'checkbox' ? !!s[x.value] : k === 'night' ? s.night === (x.value === '1') : s[k] === x.value; }); };
    const KEYS = ['shape', 'size', 'water', 'spa', 'fall', 'deck', 'light'], code = (s) => [...KEYS.map((k) => s[k]), (s.ledge ? 'l' : '') + (s.fire ? 'f' : '') + (s.kitchen ? 'k' : '') + (s.night ? 'n' : 'd')].join('-');
    const parse = (c) => { const p = String(c || '').split('-'); if (p.length !== 8 || !KEYS.every((k, i) => name(k, p[i]))) return null; const s = {}; KEYS.forEach((k, i) => { s[k] = p[i]; }); return Object.assign(s, { ledge: /l/.test(p[7]), fire: /f/.test(p[7]), kitchen: /k/.test(p[7]), night: /n/.test(p[7]) }); };
    const link = () => { const u = new URL(location.href); u.hash = ''; u.searchParams.set('pool', code(S)); return u.href; };
    let S = read(), D = null; try { S = parse(new URLSearchParams(location.search).get('pool')) || parse(localStorage.getItem('acpPool')) || S; } catch {} write(S);
    const lower = (t) => t[0].toLowerCase() + t.slice(1);
    const words = () => { const [w, h] = FT[S.shape].map((n) => Math.round(n * K[S.size])), a = [`${name('shape', S.shape)} pool, about ${w} by ${h} feet, with ${lower(name('water', S.water))} water`]; const f = []; if (S.spa !== 'none') f.push(`a ${lower(name('spa', S.spa))} spa`); if (S.fall !== 'none') f.push({ sheer: 'a stone wall waterfall', rock: 'a boulder waterfall', jets: 'deck jets' }[S.fall]); if (S.ledge) f.push('a tanning ledge'); if (S.fire) f.push('fire bowls'); if (S.kitchen) f.push('a covered kitchen'); f.push(`${{ trav: 'a travertine deck', gray: 'gray pavers', turf: 'pavers set in turf' }[S.deck]}`);
      return `${a[0]}, ${f.length > 1 ? f.slice(0, -1).join(', ') + ' and ' + f[f.length - 1] : f[0]}.`; };
    const chip = document.createElement('p'); chip.className = 'mine'; $('.form')?.prepend(chip);
    const show = () => { $$('input[name="dz-size"]', Dz).forEach((x) => { const l = $('span', x.parentNode); l.dataset.n ??= l.textContent; l.innerHTML = `${l.dataset.n}<small>${FT[S.shape].map((n) => Math.round(n * K[x.value])).join(' \u00d7 ')} ft</small>`; }); const w = words(); $('.ds', Dz).textContent = w; chip.innerHTML = '<b>Your design</b>'; chip.append(w); Dz.classList.toggle('nt', S.night); mine = { text: () => `Design: ${words()} See it: ${link()}`, light: S.light }; };
    const put = (s) => { S = s; try { localStorage.setItem('acpPool', code(S)); } catch {} show(); D?.set({ ...S }); };
    Dz.addEventListener('change', (e) => { const s = read(); if (e.target.name === 'dz-light' && !s.night) { s.night = true; write(s); } put(s); });
    $$('input[name=dz-light]', Dz).forEach((x) => x.addEventListener('click', () => { if (!S.night) { const s = { ...read(), night: true }; write(s); put(s); } })); // picking a light turns the evening on
    const views = $$('.dv button', Dz), view = (v) => { D?.view(v); views.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); }; views.forEach((b) => { b.onclick = () => view(b.dataset.v); });
    const tabs = $$('[role=tab]', Dz), pane = (i, f) => { tabs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; $('#dp' + j, Dz).hidden = i !== j; }); if (f) tabs[i].focus({ preventScroll: true }); tabs[i].parentNode.scrollTo({ left: tabs[i].offsetLeft - 40, behavior: 'smooth' }); };
    tabs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.onclick = () => pane(i); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pane((i + d + tabs.length) % tabs.length, true); } }; });
    $('[data-a=mix]', Dz).onclick = () => { const any = (k) => { const v = inp.filter((x) => x.name === 'dz-' + k).map((x) => x.value); return v[Math.floor(Math.random() * v.length)]; }; let s; do { s = { ...S, shape: any('shape'), water: any('water'), spa: any('spa'), fall: any('fall'), deck: any('deck'), light: any('light'), ledge: Math.random() > .3, fire: Math.random() > .4, kitchen: Math.random() > .5 }; } while (s.shape === S.shape); write(s); put(s); };
    $('[data-a=share]', Dz).onclick = async (e) => { const b = e.currentTarget, u = link(), say = (t) => { b.textContent = t; setTimeout(() => { b.textContent = 'Share it'; }, 2200); }; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'My pool design', url: u }); else { await navigator.clipboard.writeText(u); say('Link copied'); } } catch (x) { if (x.name !== 'AbortError') prompt('Copy this link', u); } };
    $('.df2 .btn', Dz).addEventListener('click', () => { const f = $('.form'); if (!f?.elements.project) return; const r = $$('input[name=project]', f); if (!r.some((x) => x.checked)) r[0].checked = true; const on = { Spa: S.spa !== 'none', 'Tanning ledge': S.ledge, Waterfall: S.fall === 'sheer' || S.fall === 'rock', 'Fire feature': S.fire, 'Outdoor kitchen': S.kitchen, 'Color lighting': S.night && S.light !== 'white' }; $$('input[name=features]', f).forEach((x) => { if (x.value in on) x.checked = on[x.value]; }); });
    show(); const no = () => { $('.dno', Dz).hidden = false; Dz.classList.add('flat'); };
    import('./design.js' + V).then(({ design }) => { if (bye.signal.aborted) return; try { D = design(cv, { ...S }, { reduced: RM }); } catch (e) { console.warn('3D yard not available', e); return no(); }
      const fit = () => D.side(wide() ? (innerWidth >= 2000 ? 247 : 210) / innerWidth : 0); fit(); listen('resize', fit); const o = new IntersectionObserver(([x]) => { D.live = x.isIntersecting; }); o.observe(cv); off.push(() => { o.disconnect(); D.dispose(); }); window.__acpYard = D;
      let p = null; cv.addEventListener('pointerdown', (e) => { p = { x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.m += Math.abs(dx) + Math.abs(dy); if (p.m < 6) return; D.turn(dx / cv.clientWidth, e.pointerType === 'mouse' ? dy / cv.clientHeight : 0); p.x = e.clientX; p.y = e.clientY; views.forEach((b) => b.setAttribute('aria-pressed', false)); });
      cv.addEventListener('pointerup', (e) => { const b = cv.getBoundingClientRect(); if (p && p.m < 6) D.tap((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); p = null; }); cv.addEventListener('pointercancel', () => { p = null; });
    }).catch((e) => { console.warn(e); no(); });
  }

  // ---- quote form. In Wix the lead goes to the page code; it only says "sent" once Wix confirms it.
  $$('.form').forEach((f) => {
    const st = $$('fieldset', f), nx = $('.next', f), bk = $('.bk', f), msg = $('.msg', f); let i = 0;
    const s = (n) => { i = n; st.forEach((x, j) => { x.hidden = j !== i; }); bk.hidden = !i; nx.textContent = i === st.length - 1 ? f.dataset.cta || 'Get my free quote' : 'Next'; msg.textContent = ''; };
    const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
    bk.onclick = () => s(i - 1); s(0);
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (i < st.length - 1) { if (!i && !f.elements.project.value) return say('Pick one to continue.', true); s(i + 1); $('input,textarea', st[i]).focus({ preventScroll: true }); return; }
      const bad = $$('input,textarea', st[i]).find((x) => !x.checkValidity()); if (bad) { bad.focus(); return say(bad.type === 'email' ? 'Check the email address.' : 'Fill in your name, email and phone so we can reach you.', true); }
      const d = new FormData(f); if (d.get('website')) return; // honeypot
      const lead = { project: d.get('project'), features: d.getAll('features').join(', '), firstName: d.get('firstName').trim(), lastName: d.get('lastName').trim(), email: d.get('email').trim(), phone: d.get('phone').trim(), message: (mine ? mine.text() + '\n\n' : '') + d.get('message').trim().slice(0, mine ? 1000 : 1500), page: location.pathname };
      nx.disabled = true; say('Sending\u2026'); const r = await send(lead); nx.disabled = false;
      if (r === 'ok') { f.innerHTML = '<h3 tabindex="-1">Got it. We\u2019ll be in touch within 24 hours.</h3><p style="margin-top:12px">If you\u2019d rather talk now, call <a class="tl" href="tel:2813247200">281-324-7200</a>.</p>'; $('h3', f).focus(); }
      else say(r === 'preview' ? 'This is a preview, so nothing was sent. The form goes live with the Wix site.' : 'That didn\u2019t go through. Please call 281-324-7200 and we\u2019ll take it from there.', r !== 'preview');
    };
  });
  function send(lead) {
    return new Promise((ok) => {
      const id = Math.random().toString(36).slice(2); const t = setTimeout(() => done('error'), 15000); let mo;
      const done = (r) => { clearTimeout(t); mo?.disconnect(); removeEventListener('message', on); ok(r); };
      const on = (e) => { if (e.source === parent && e.data?.type === 'acp-lead-result' && e.data.id === id) done(e.data.ok ? 'ok' : 'error'); };
      if (host) { // custom element inside Wix
        mo = new MutationObserver(() => { try { const r = JSON.parse(host.getAttribute('lead-result')); if (r.id === id) done(r.ok ? 'ok' : 'error'); } catch {} }); mo.observe(host, { attributes: true, attributeFilter: ['lead-result'] });
        host.dispatchEvent(new CustomEvent('acp-lead', { detail: { id, lead } }));
      } else if (parent !== window) { addEventListener('message', on); parent.postMessage({ type: 'acp-lead', id, lead }, '*'); } else done('preview');
    });
  }
  tick(); listen('load', ask); if (/^#[\w-]+$/.test(location.hash)) { const t = $(location.hash); t && setTimeout(() => go(t.getBoundingClientRect().top + scrollY), 400); }
  // On the Wix test site only: when a new version goes up, an open page updates itself and stays where you were.
  if (host?.page && new URLSearchParams(location.search).has('rc')) {
    const get = () => fetch(`${BASE.href.replace(/assets\/$/, '')}${host.page()}.html`, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : '')), typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !['radio', 'checkbox', 'range'].includes(a.type); }; let was = '';
    const look = async () => { if (document.hidden) return; try { const t = await get(); if (!t) return; if (was && t !== was && !typing()) { sessionStorage.acpAt = location.pathname + '|' + Math.round(scrollY); location.reload(); } was ||= t; } catch {} };
    get().then((t) => { was = t; }).catch(() => {}); const tick2 = setInterval(look, 15000); listen('focus', look); off.push(() => clearInterval(tick2));
    try { const [p, y] = (sessionStorage.acpAt || '').split('|'); sessionStorage.removeItem('acpAt'); if (p === location.pathname) setTimeout(() => scrollTo({ top: +y, behavior: 'instant' }), 700); } catch {}
  }
  return () => { // the element left the page
    bye.abort(); off.forEach((f) => f()); io.disconnect(); if (open || drawer.classList.contains('on')) closeAll(); if (window.__acpBuild) { window.__acpBuild.live = false; window.__acpBuild = null; } $$('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
    setTimeout(() => $$('canvas').forEach((c) => c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()), 300);
  };
}
if (!window.ACP_EMBED) { const r = document.querySelector('.acp'); if (r) start(r); }
