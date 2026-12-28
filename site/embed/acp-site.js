// <acp-site>: runs the GitHub-hosted Austin Custom Pools page inside a Wix page.
// In Wix Studio: Add > Embed code > Custom element, server URL = this file, tag name = acp-site.
// The page is picked from the address (/remodel loads remodel.html). The attribute page="remodel" forces one.
(() => {
  const fileFor = (path) => { const p = path.split('/').filter(Boolean), s = p[0] === 'blog' && p[1] ? 'blog-' + p[1] : p.pop() || ''; return /^[\w-]+$/.test(s) ? s : 'index'; }; // /blog/pool-cost-houston is blog-pool-cost-houston.html
  const BASE = 'https://becausemarketing2025.github.io/austin-custom-pools/';
  const pages = new Map();
  // Wix's page framework (React) swallows clicks and typing inside the page until it has finished starting up, which can take many seconds.
  // This lets those events through to the site. From the element inwards, stopPropagation works as usual again.
  const HELD = ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'change', 'submit', 'reset', 'focusin', 'focusout', 'toggle'];
  const held = (e) => { if (e.target.closest?.('acp-site')) e.stopPropagation = () => {}; }, free = (e) => { delete e.stopPropagation; };
  HELD.forEach((t) => addEventListener(t, held, { capture: true, passive: true }));
  if (customElements.get('acp-site')) return;
  // The logo while a page loads: a drop falls, three rings spread from it, and the name comes up letter by letter. Each letter is its own layer
  // and only opacity and transform move, so a busy page can slow it down but never pull it out of line. After that only the rings and the drop repeat.
  const NAME = '49 36 439 443M262 42l2 0 3 2 6 10 106 278 26 66 10 22 7 12 6 10 3 4 8 8 7 5 10 3 8 2 16 2 2 2 0 2-3 2-7 1-56 0-32-1-14-1-3-1 0-4 6-4 2-4-1-6-51-138-3-5-2-1-6 0-114 0-2 0-4 2-9 22-30 90 0 4-2 2-2 16 0 8 2 4 3 4 4 2 6 3 16 1 1 4-1 2-2 1-4 0-46-2-38 2-26 0-6-1-3-2 0-2 3-3 16 0 10-2 10-5 4-3 9-9 7-12 7-14 8-22 124-342 5-10zM252 128l-4 10-47 144-1 4 2 1 108 0 1-1 0-4-53-150-2-4-2-1z|430 144 344 341M444 150l50 1 44-1 7 2 1 2-2 3-16 2-6 3-5 8-1 12-1 32 0 132 2 28 3 14 5 18 9 16 9 12 13 11 12 7 18 7 26 2 20-2 10-3 18-8 14-10 11-12 7-12 7-16 4-16 3-32 1-18-1-120-2-40-3-8-3-2-6-3-20-2-3-3 1-2 2-1 6-1 46 1 36-1 6 1 2 1 0 2-2 3-10 1-10 3-4 5-2 4-3 24 0 136 0 20-2 18-5 22-8 22-10 18-6 8-8 8-8 7-12 8-12 6-16 6-18 4-20 2-20-1-16-1-12-3-20-6-16-8-8-5-6-5-10-10-11-14-8-16-6-18-4-20-2-26 0-142 0-24-2-8-2-6-5-5-2-1-10-2-14-1-2-3 1-2z|774 137 195 348M876 144l18-1 20 2 38 7 1 2-2 14 0 34-1 4-2 2-2 0-2-1-4-15-4-10-7-8-7-4-12-5-16-4-26 0-16 4-10 5-8 6-7 8-3 6-3 8 0 20 2 8 4 8 4 6 13 14 18 14 40 28 12 9 13 11 17 19 8 13 5 10 3 12 2 10 1 10-2 16-4 16-4 8-6 10-11 12-10 8-10 7-16 6-18 4-20 2-16 0-26-2-24-6-10-4-5-5-1-10 1-30 2-20 1-2 4-1 1 1 1 4 1 14 3 8 5 10 7 7 10 8 8 3 12 5 12 2 16 0 10 0 12-3 14-5 10-7 8-9 5-9 4-12 0-24-4-12-6-10-9-10-14-13-54-41-23-20-11-14-8-12-5-10-4-14 0-22 2-12 8-18 11-14 10-8 16-9 18-6z|975 139 292 340M993 146l1-1 2 0 12 3 22 3 18 0 170 0 18 0 22-4 2 0 1 1 0 10-1 42-1 4-1 2-2 0-3-2-2-16-3-4-6-5-8-4-8-2-22-2-56-1-2 0-2 2 0 224 2 46 1 8 2 6 3 3 6 4 8 2 18 1 2 2 0 2-2 2-2 1-22 0-36-2-44 2-6-1-2-2 0-2 2-1 14-2 5-3 3-2 3-6 2-6 1-14 1-56 0-206-1-2-6 0-66 1-18 2-6 2-7 5-5 6-7 14-3 2-3-2 0-6 8-40z|1276 144 126 335M1288 150l46 1 42-1 8 2 1 2-3 3-10 1-10 3-3 3-4 8-1 48 0 158 1 48 1 16 2 10 3 6 3 3 4 2 8 2 14 0 4 1 1 2 1 2-4 3-22 0-36-2-42 2-6 0-3-3 0-2 3-2 12-2 6-2 3-4 4-10 1-18 1-20 1-206-1-24-2-10-3-6-2-2-6-3-16-2-1-1-1-2 0-2z|1411 139 366 343M1453 146l3-1 4 0 8 6 248 260 1-1 0-8-2-118-2-40 0-56-2-12-2-8-3-4-4-3-8-2-20-2-2-1-1-4 9-2 46 1 38-1 6 1 1 1 0 2-3 3-10 1-10 3-3 3-2 4-2 8-1 28-1 258 0 10-1 3-4 1-6-3-30-27-96-96-128-135-1 3 0 20 5 172 1 28 3 12 2 5 4 5 4 2 8 3 18 1 2 2 0 2-2 2-4 1-26 0-18-2-32 2-16 0-4-1-1-4 1-2 14-1 10-4 3-3 4-10 1-30 0-254 1-12z|77 547 144 159M148 554l6-1 24 0 34 6 2 1-1 32-3 2-1-2-1-8-4-9-6-6-8-4-16-3-18-1-16 2-12 5-8 5-8 9-5 8-4 12-2 14 0 12 2 12 4 10 8 14 12 12 15 9 18 6 22 0 12-3 6-3 4-3 5-8 3-9 2 0 1 1 0 4-4 20-3 5-4 2-8 2-18 1-12 0-20-1-16-5-12-5-12-8-8-9-6-8-5-10-4-16 0-24 5-16 7-14 11-12 12-9 14-6z|227 550 157 156M234 556l44 0 2 2-2 1-4 0-4 2-3 7 0 74 1 10 1 8 2 8 3 6 8 9 12 8 14 2 6 0 10-3 10-5 9-9 3-6 3-8 2-12 0-12 0-70-3-7-4-2-8 0-1-1 1-2 2 0 18 0 20 0 2 1 0 1-6 1-4 2-2 5-1 10 0 60-1 14-3 16-3 6-4 7-6 7-12 8-12 5-12 1-10 0-14-1-8-3-10-5-8-8-3-3-5-10-4-16-1-70-1-16-2-6-4-2-8-1-1-1z|393 547 92 159M434 554l4-1 18 0 18 3 1 2-1 20-2 3-3-9-5-6-6-3-6-2-10 0-6 0-8 2-6 5-5 8 0 6 0 6 2 4 6 8 11 9 16 10 10 8 10 12 4 7 2 6 1 14 0 4-4 10-8 10-7 5-4 2-8 2-12 1-12 0-12-1-8-3-4-2-1-2 0-16 2-10 1-1 1 1 2 12 4 6 11 7 10 2 10 0 8-2 5-3 7-7 3-5 1-6-1-10-5-9-10-9-18-14-14-11-8-11-3-4-2-6 0-10 0-6 3-6 3-6 9-8 10-5z|497 547 135 157M508 554l2-1 6 2 12 1 82 0 14-1 2 1-1 22-1 3-2-3-2-7-4-3-8-3-32 0-1 1-1 94 1 26 3 6 4 2 10 1 1 1-1 1-2 1-26-1-18 1-2-1-1-1 1-1 6-1 3-2 2-4 1-6 1-14 0-102-3-1-36 1-6 2-4 4-2 4-2 3-1-3 0-6 3-10z|631 547 166 159M702 554l20-1 14 2 14 5 10 5 12 9 11 14 5 14 3 10 0 18-2 14-4 12-7 12-10 12-8 6-14 8-6 3-10 2-18 1-16-1-10-2-14-6-11-9-10-10-7-14-5-12-1-8-1-16 3-14 6-16 7-10 7-9 14-10 12-5zM700 562l-12 3-10 6-9 9-6 10-4 12-2 18 1 14 3 16 5 10 6 10 8 8 8 7 14 6 10 1 10 1 12-2 16-8 9-9 6-10 3-10 3-16 0-22-3-12-3-10-6-10-9-10-6-5-12-6-8-2-12-1z|804 547 205 157M839 554l3-1 3 3 56 112 3 3 56-115 2-3 2 0 3 9 10 98 4 24 3 5 4 4 8 2 6 0 1 1-1 1-28 0-12-1-1-2 2-4-4-48-2-8-3-34-1-4-1-2-46 94-4 8-2 1-2 0-2-3-13-22-37-76-2 2-1 6-6 72 0 14 3 3 8 2 2 1-4 2-18-1-16 1-2-1 0-2 10-2 3-5 15-126z|1083 550 112 154M1090 556l52 0 18 1 8 2 10 6 4 5 5 8 2 10-1 8-1 6-3 8-6 9-10 8-8 3-8 3-18 0-3-1 1-1 2-1 12-1 8-3 6-3 7-7 4-8 1-6-1-14-4-10-3-4-7-6-5-3-6-2-6-1-6 0-11 2 0 120 2 6 1 2 6 2 8 1 1 1-1 1-46 1-2-2 2-1 4-1 4-2 2-10 1-24 0-74 0-16-2-6-5-2-8-1-1-1z|1204 547 166 160M1274 554l6-1 16 0 14 3 12 3 12 7 11 8 9 12 5 8 4 14 1 12-1 20-4 14-6 12-11 13-10 8-14 8-14 4-18 2-18-2-10-3-12-5-14-11-9-10-8-16-3-12-2-14 1-14 4-14 6-12 12-14 11-9 10-5 6-3zM1272 562l-12 4-10 6-8 9-7 11-3 12-1 14 0 16 2 12 2 6 5 10 5 8 8 8 9 7 14 6 10 2 10 0 10-2 10-4 10-7 5-6 6-8 3-8 3-12 1-20-1-16-4-12-4-10-9-11-6-6-10-6-12-4-12-1z|1381 547 166 159M1451 554l5-1 20 1 16 3 14 6 12 8 8 9 7 10 6 14 2 16-1 14-3 16-8 16-7 9-10 9-14 9-16 5-16 2-22-1-8-2-14-6-12-9-10-12-9-16-4-14 0-14 1-12 6-18 8-14 10-11 12-8 12-6zM1448 562l-12 4-10 6-7 8-5 8-4 10-3 12 0 24 2 10 3 8 8 16 7 8 11 9 14 6 10 2 12-1 8-1 10-4 10-7 9-10 4-8 4-12 2-16 0-10-2-16-4-12-5-9-8-10-6-6-10-6-12-4-12-1z|1557 550 107 155M1564 556l18 0 26 0 2 0 2 2-2 1-6 0-4 2-2 3-1 4 0 98 0 10 2 8 3 3 4 2 10 1 18 1 8-2 4-1 4-3 3-5 3-8 2 2-1 6 0 8-3 8-4 2-8 1-44-2-30 1-3-2 9-3 2-1 1-2 1-8 1-16 0-88-1-10-2-6-6-3-6 0-1-1z|1670 547 92 159M1711 554l7-1 16 0 16 3 1 2 0 20-1 3-2-1-3-10-5-4-10-4-12-1-8 1-9 4-6 6-1 6-1 4 3 10 6 8 6 5 26 18 13 13 6 10 2 6 1 10-1 10-2 6-3 5-10 10-6 3-8 3-12 1-10 0-16-1-8-3-3-2-1-2 0-8 1-18 1-1 2 2 1 7 2 6 5 6 8 4 10 3 12 0 8-3 6-3 5-5 2-4 2-8 0-6-2-6-3-6-9-8-23-18-12-10-6-8-5-10-1-6 0-8 1-8 3-5 4-5 6-6 6-3z'.split('|'); // A U S T I N, then C U S T O M P O O L S
  const RINGS = '2048 237 595 184M2580 244l2-1 10 6 22 15 10 10 8 12 5 12 0 10 0 8-5 12-6 10-10 10-16 13-18 10-20 9-22 8-20 6-34 8-36 7-30 3-34 3-82 0-64-6-52-10-30-8-24-9-18-7-22-12-14-10-15-15-6-8-3-8-2-8 0-14 6-16 6-8 8-9 18-14 1 1-5 6-8 12-4 12-1 6 1 8 4 12 2 4 6 8 10 11 20 14 24 12 26 9 28 9 28 6 40 6 50 4 30 0 30-1 48-3 40-6 26-6 30-9 24-9 18-8 14-9 16-12 11-12 5-10 3-8 1-12-1-6-3-8-5-10-11-12z|1919 295 873 218M2725 302l1-1 12 7 14 9 13 11 11 14 4 6 5 12 1 10-1 10-5 12-8 13-8 9-8 7-20 14-26 13-24 10-44 15-36 9-44 9-40 6-54 6-62 4-24 0-78 0-34-2-26-2-56-6-38-6-42-8-46-12-30-10-34-14-20-11-21-14-16-14-10-14-4-10-2-10 0-6 2-10 6-14 6-8 10-10 7-7 12-8 1 1-8 8-7 10-7 16 1 16 3 10 4 8 13 15 12 9 16 11 24 12 36 14 40 12 44 9 48 9 56 6 58 3 66 1 30 0 68-4 52-6 24-4 44-8 24-6 30-9 32-11 28-12 18-10 18-14 13-13 4-6 4-8 2-6 1-8-2-14-5-12-9-12-14-13z|1817 326 1094 311M2848 332l8 5 16 15 10 11 6 9 9 14 4 10 2 6 2 14 0 22-3 10-5 14-8 14-7 9-10 11-11 10-21 17-28 17-36 18-46 19-44 13-48 13-64 12-60 8-68 5-48 2-54 1-56-2-74-6-60-8-62-12-48-12-46-15-40-15-18-9-22-11-32-20-18-14-7-7-11-11-8-11-9-14-6-14-2-8-2-12 0-12 2-12 5-14 5-12 8-12 11-13 12-12 8-5-9 12-8 14-5 16-3 16 1 14 2 10 5 16 7 12 9 14 11 12 16 14 16 12 34 21 42 20 50 18 42 12 24 6 62 11 62 9 50 4 42 2 58 0 64-2 50-5 46-5 48-8 54-13 42-12 48-17 32-14 32-18 19-13 19-16 10-10 10-12 11-16 6-14 3-14 1-22-2-12-3-8-9-20z'.split('|');
  // Each piece is its box in the logo (x y width height) followed by its path. Small boxes are quick to paint, so no letter arrives late.
  const part = (p, c, t) => { const i = p.indexOf('M'), box = p.slice(0, i), [x, y, w, h] = box.split(' ').map(Number), of = (n, all) => (n / all * 100).toFixed(3) + '%'; return `<svg class="${c}" style="--t:${t}s;left:${of(x, 2970)};top:${of(y, 740)};width:${of(w, 2970)};height:${of(h, 740)};transform-origin:${of(2364 - x, w)} ${of(311 - y, h)}" viewBox="${box}"><path d="${p.slice(i)}"/></svg>`; };
  const MARK = `<style>.acpl{position:relative;width:min(380px,74vw);aspect-ratio:2970/740;fill:#fff}.acpl svg{position:absolute;display:block;overflow:visible}.acpl .n{animation:acpn .5s var(--t) cubic-bezier(.2,.7,.2,1) both}.acpl .r{animation:acpr .6s var(--t) cubic-bezier(.2,.7,.2,1) both,acpp 2s calc(var(--t) + .6s) ease-in-out infinite}.acpl b{position:absolute;left:79.6%;top:42%;width:7px;height:7px;margin:-3px;border-radius:0 50% 50% 50%;background:#fff;opacity:0;animation:acpd .34s ease-in both,acpe 2s .9s infinite}@keyframes acpn{from{opacity:0;transform:translateY(9px)}}@keyframes acpr{from{opacity:0;transform:scale(.55)}}@keyframes acpp{45%,65%{opacity:.38}}@keyframes acpd{0%{opacity:0;transform:translateY(-90px) rotate(45deg)}30%,99%{opacity:1}100%{opacity:0;transform:rotate(45deg)}}@keyframes acpe{0%,78%{opacity:0;transform:translateY(-90px) rotate(45deg);animation-timing-function:ease-in}84%{opacity:1}99%{opacity:1;transform:rotate(45deg)}100%{opacity:0;transform:rotate(45deg)}}.acpv{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;background:radial-gradient(circle at 50% 48%,#0d3f5f,#061a2e 62%);pointer-events:none;transition:opacity .45s}.acpv.out{opacity:0}.again .n{animation:none}.again .r{animation-name:none,acpp}.again .acpl{animation:acpi .25s .1s both}@keyframes acpi{from{opacity:0}}@media(prefers-reduced-motion:reduce){.acpl *{animation:none!important}}</style><div class="acpl">${NAME.map((d, i) => part(d, 'n', (i < 6 ? .38 + i * .05 : .5 + (i - 6) * .03).toFixed(2))).join('')}${RINGS.map((d, i) => part(d, 'r', (.3 + i * .1).toFixed(2))).join('')}<b></b></div>`;
  customElements.define('acp-site', class extends HTMLElement {
    connectedCallback() {
      if (this.started) return; this.started = true; HELD.forEach((t) => this.addEventListener(t, free, { capture: true, passive: true }));
      if (location.hostname === 'static.parastorage.com') return this.preview();
      this.style.cssText += ';display:block;width:100%;height:auto;min-height:100vh;background:#061a2e';
      this.mark = MARK; let again = false; try { again = !!sessionStorage.acpSeen; sessionStorage.acpSeen = 1; } catch {} const v = Object.assign(document.createElement('div'), { className: again ? 'acpv again' : 'acpv', innerHTML: MARK }); v.setAttribute('aria-hidden', 'true'); document.documentElement.append(v);
      const cap = setTimeout(() => this.loaded(), 12000); const drawn = again || matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1350; this.drawn = new Promise((ok) => setTimeout(ok, drawn)); this.loaded = () => { performance.mark('acp-ready'); clearTimeout(cap); v.classList.add('out'); setTimeout(() => v.remove(), 600); this.loaded = () => {}; }; // the page calls loaded() as soon as it is ready; nobody waits longer than 12 seconds. The first page of a visit lets the logo finish drawing (1.35 s); later pages show it already drawn
      this.ahead(this.page());
      this.load().catch((e) => {
        console.error('acp-site', e); this.loaded();
        this.innerHTML = '<p style="padding:20vh 24px;color:#fff;font:18px/1.5 sans-serif;text-align:center">The page could not load. Please refresh, or call <a style="color:#f4b25f" href="tel:2813247200">281-324-7200</a>.</p>';
      });
    }
    // Moving the element within a page also disconnects it for a moment, so check again before taking it down.
    disconnectedCallback() { setTimeout(() => { if (this.isConnected) return; this.started = false; this.stop?.(); this.stop = null; if (this.fit) removeEventListener('resize', this.fit); }, 120); }
    // The 3D yard needs one large file. Ask for it at once, not after the page and its code have come in.
    ahead(page, v) {
      if (page !== 'design-your-pool' || navigator.connection?.saveData) return;
      const get = (f) => { if (!document.querySelector(`link[href="${BASE + f}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: BASE + f })); };
      if (v !== undefined) get('assets/design.js' + v); else get('assets/vendor/three.module.min.js');
    }
    // The page a visitor points at is fetched before they click. Always asks GitHub for the newest one.
    fetchPage(path) {
      const page = fileFor(path), had = pages.get(page); if (had) return had; this.ahead(page);
      const p = fetch(`${BASE}${page}.html`, { cache: 'no-cache' }).then((r) => { if (r.status === 404 && page !== 'index') return this.fetchPage('/'); if (!r.ok) throw new Error(r.status); return r.text(); }); /* an unknown address shows Home */ pages.set(page, p); p.catch(() => pages.delete(page)); return p;
    }
    page() {
      return fileFor(this.getAttribute('page') || location.pathname);
    }
    // The Wix editor draws custom elements in a sandboxed frame that stretches to its content, where screen-height sections
    // would grow forever. There the page gets its own scrolling frame. The address isn't known either, so set page="remodel" to see that page.
    preview() {
      const f = Object.assign(document.createElement('iframe'), { src: `${BASE}${this.page()}.html`, title: 'Preview' });
      f.style.cssText = `display:block;width:100%;height:${Math.max(700, innerHeight)}px;border:0`; this.replaceChildren(f);
    }
    // Wix wraps the element in boxes that can clip and cap it. overflow:hidden stops the pinned scroll scenes, and sections stop at a maximum width.
    unbox() {
      for (let e = this.parentElement; e && e !== document.body; e = e.parentElement) {
        const c = getComputedStyle(e); if (/hidden|auto|scroll/.test(c.overflowX + c.overflowY) && e.scrollHeight <= e.clientHeight + 1) e.style.overflow = 'clip';
      }
      const fit = () => {
        this.style.width = '100%'; this.style.marginLeft = '0px';
        const full = document.documentElement.clientWidth, b = this.getBoundingClientRect();
        if (Math.abs(b.width - full) > 1 || Math.abs(b.left) > 1) { this.style.width = full + 'px'; this.style.marginLeft = -b.left + 'px'; }
      };
      fit(); this.fit = fit; addEventListener('resize', fit);
    }
    async load() {
      window.ACP_EMBED = true; // stops acp.js from starting itself when it is imported below
      const page = this.page();
      const doc = new DOMParser().parseFromString(await this.fetchPage(page === 'index' ? '/' : '/' + page), 'text/html');
      const css = doc.querySelector('link[rel=stylesheet]').getAttribute('href'), js = doc.querySelector('script[type=module]').getAttribute('src'); this.ahead(page, js.slice((js + '?').indexOf('?')));
      const styled = document.querySelector(`link[href="${BASE + css}"]`) ? 0 : new Promise((ok) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: BASE + css, onload: ok, onerror: ok })); });
      const [{ start }] = await Promise.all([import(BASE + js), styled]); // both ready before anything shows, so a form can't be sent before its code is attached
      const root = document.importNode(doc.querySelector('.acp'), true);
      const rc = new URLSearchParams(location.search).get('rc'), q = rc ? `?rc=${encodeURIComponent(rc)}` : ''; // a Wix test site stays on the test site
      root.querySelectorAll('a[href]').forEach((a) => { // remodel.html becomes /remodel, so visitors move between real Wix pages
        const m = a.getAttribute('href').match(/^([\w-]+)\.html(#.*)?$/); if (m) a.setAttribute('href', (m[1] === 'index' ? '/' : '/' + m[1].replace(/^blog-/, 'blog/')) + q + (m[2] || ''));
      });
      await this.drawn; // the page opens once the logo is complete, so its own opening is seen too
      if (!this.isConnected) return; this.replaceChildren(root); this.unbox();
      this.stop = start(root, this);
    }
  });
})();
