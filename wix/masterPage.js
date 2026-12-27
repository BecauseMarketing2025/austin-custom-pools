// Wix site-wide code (masterPage.js). Saves quote requests sent by the <acp-site> element on any page, and puts
// each page's words in the page source for search engines and AI crawlers that don't run JavaScript.
// The element has the ID customElement1 on every page, because the pages are copies of Home.
import { submitLead } from 'backend/leads.web';
import wixLocation from 'wix-location';
import { rendering } from 'wix-window';
import { fetch } from 'wix-fetch';

const SEO = 'https://becausemarketing2025.github.io/austin-custom-pools/seo/';

$w.onReady(async () => {
  const site = $w('#customElement1');
  if (!site || !site.on) return; // Wix's own pages, such as Events
  site.on('acp-lead', async (event) => {
    const { id, lead } = event.detail;
    let ok = false;
    try { ok = (await submitLead(lead)).ok; } catch (e) { console.error(e); }
    site.setAttribute('lead-result', JSON.stringify({ id, ok })); // the form shows "Got it" only after this
  });
  if (rendering.env !== 'backend') return;
  try {
    const p = [wixLocation.prefix, ...wixLocation.path].filter(Boolean);
    const page = p[0] === 'blog' && p[1] ? 'blog-' + p[p.length - 1] : p[p.length - 1] || 'index';
    const r = await fetch(SEO + page + '.html', { method: 'get' });
    // Visitors get the designed page instead. This text only shows if that hasn't loaded after 6 seconds.
    if (r.ok) site.seoMarkup = '<style>.acp-pre{font:17px/1.6 sans-serif;padding:24px;animation:acppre .3s 6s both}@keyframes acppre{from{opacity:0}}</style><div class="acp-pre">' + (await r.text()) + '</div>';
  } catch (e) { console.error(e); }
});
