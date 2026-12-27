// <acp-site>: runs the GitHub-hosted Austin Custom Pools page inside a Wix page.
// In Wix Studio: Add > Embed code > Custom element, server URL = this file, tag name = acp-site.
// The page is picked from the address (/remodel loads remodel.html). Set the attribute page="remodel" to force one.
(() => {
  const BASE = 'https://becausemarketing2025.github.io/austin-custom-pools/';
  const PAGES = ['new-construction', 'remodel', '3d-designs', 'features', 'process', 'financing', 'about-us', 'testimonials', 'review'];
  if (customElements.get('acp-site')) return;
  customElements.define('acp-site', class extends HTMLElement {
    connectedCallback() {
      if (this.started) return; this.started = true;
      this.style.cssText += ';display:block;width:100%;height:auto;min-height:100vh;background:#061a2e';
      this.load().catch((e) => {
        console.error('acp-site', e);
        this.innerHTML = '<p style="padding:20vh 24px;color:#fff;font:18px/1.5 sans-serif;text-align:center">The page could not load. Please refresh, or call <a style="color:#f4b25f" href="tel:2813247200">281-324-7200</a>.</p>';
      });
    }
    async load() {
      const slug = this.getAttribute('page') || location.pathname.split('/').filter(Boolean).pop() || '';
      const page = PAGES.includes(slug) ? slug : 'index';
      const res = await fetch(`${BASE}${page}.html`); if (!res.ok) throw new Error(res.status);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const css = doc.querySelector('link[rel=stylesheet]').getAttribute('href'), js = doc.querySelector('script[type=module]').getAttribute('src');
      const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: BASE + css });
      const styled = new Promise((ok) => { link.onload = link.onerror = ok; }); document.head.append(link); await styled;
      const root = document.importNode(doc.querySelector('.acp'), true);
      root.querySelectorAll('a[href]').forEach((a) => { // remodel.html becomes /remodel, so visitors move between real Wix pages
        const m = a.getAttribute('href').match(/^([\w-]+)\.html(#.*)?$/); if (m) a.setAttribute('href', (m[1] === 'index' ? '/' : '/' + m[1]) + (m[2] || ''));
      });
      this.replaceChildren(root); window.ACP_EMBED = true;
      (await import(BASE + js)).start(root, this);
    }
  });
})();
