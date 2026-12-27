// <acp-site>: runs the GitHub-hosted Austin Custom Pools page inside a Wix page.
// In Wix Studio: Add > Embed code > Custom element, server URL = this file, tag name = acp-site.
// The page is picked from the address (/remodel loads remodel.html). The attribute page="remodel" forces one.
(() => {
  const BASE = 'https://becausemarketing2025.github.io/austin-custom-pools/';
  const PAGES = ['new-construction', 'remodel', '3d-designs', 'features', 'process', 'financing', 'about-us', 'testimonials', 'review', 'google', 'social', 'presentation', 'projects'];
  const pages = new Map();
  // Wix's page framework (React) swallows clicks and typing inside the page until it has finished starting up, which can take many seconds.
  // This lets those events through to the site. From the element inwards, stopPropagation works as usual again.
  const HELD = ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'change', 'submit', 'reset', 'focusin', 'focusout', 'toggle'];
  const held = (e) => { if (e.target.closest?.('acp-site')) e.stopPropagation = () => {}; }, free = (e) => { delete e.stopPropagation; };
  HELD.forEach((t) => addEventListener(t, held, { capture: true, passive: true }));
  if (customElements.get('acp-site')) return;
  customElements.define('acp-site', class extends HTMLElement {
    connectedCallback() {
      if (this.started) return; this.started = true; HELD.forEach((t) => this.addEventListener(t, free, { capture: true, passive: true }));
      if (location.hostname === 'static.parastorage.com') return this.preview();
      this.style.cssText += ';display:block;width:100%;height:auto;min-height:100vh;background:#061a2e';
      this.load().catch((e) => {
        console.error('acp-site', e);
        this.innerHTML = '<p style="padding:20vh 24px;color:#fff;font:18px/1.5 sans-serif;text-align:center">The page could not load. Please refresh, or call <a style="color:#f4b25f" href="tel:2813247200">281-324-7200</a>.</p>';
      });
    }
    // Wix moves between pages without a reload and swaps this element. Moving it within a page also disconnects it for a moment, so check again.
    disconnectedCallback() { setTimeout(() => { if (this.isConnected) return; this.started = false; this.stop?.(); this.stop = null; if (this.fit) removeEventListener('resize', this.fit); }, 120); }
    // The page a visitor points at is fetched before they click. Always asks GitHub for the newest one.
    fetchPage(path) {
      const slug = path.split('/').filter(Boolean).pop() || '', page = PAGES.includes(slug) ? slug : 'index', had = pages.get(page); if (had) return had;
      const p = fetch(`${BASE}${page}.html`, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }); pages.set(page, p); p.catch(() => pages.delete(page)); return p;
    }
    page() {
      const slug = this.getAttribute('page') || (window.__acpNext?.path ?? location.pathname).split('/').filter(Boolean).pop() || '';
      return PAGES.includes(slug) ? slug : 'index';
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
      const next = window.__acpNext; window.__acpNext = null; if (next) scrollTo({ top: 0, behavior: 'instant' });
      const doc = new DOMParser().parseFromString(await this.fetchPage(page), 'text/html');
      const css = doc.querySelector('link[rel=stylesheet]').getAttribute('href'), js = doc.querySelector('script[type=module]').getAttribute('src');
      const styled = document.querySelector(`link[href="${BASE + css}"]`) ? 0 : new Promise((ok) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: BASE + css, onload: ok, onerror: ok })); });
      const [{ start }] = await Promise.all([import(BASE + js), styled]); // both ready before anything shows, so a form can't be sent before its code is attached
      const root = document.importNode(doc.querySelector('.acp'), true);
      const rc = new URLSearchParams(location.search).get('rc'), q = rc ? `?rc=${encodeURIComponent(rc)}` : ''; // a Wix test site stays on the test site
      root.querySelectorAll('a[href]').forEach((a) => { // remodel.html becomes /remodel, so visitors move between real Wix pages
        const m = a.getAttribute('href').match(/^([\w-]+)\.html(#.*)?$/); if (m) a.setAttribute('href', (m[1] === 'index' ? '/' : '/' + m[1]) + q + (m[2] || ''));
      });
      if (!this.isConnected) return; this.replaceChildren(root); this.unbox();
      this.stop = start(root, this, next ? next.hash : location.hash);
    }
  });
})();
