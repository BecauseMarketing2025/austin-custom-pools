// Wix site-wide code (masterPage.js). Saves quote requests sent by the <acp-site> element on any page.
// The element has the ID customElement1 on every page, because the pages are copies of Home.
import { submitLead } from 'backend/leads.web';

$w.onReady(() => {
  const site = $w('#customElement1');
  if (!site || !site.on) return; // Wix's own pages, such as Events
  site.on('acp-lead', async (event) => {
    const { id, lead } = event.detail;
    let ok = false;
    try { ok = (await submitLead(lead)).ok; } catch (e) { console.error(e); }
    site.setAttribute('lead-result', JSON.stringify({ id, ok })); // the form shows "Got it" only after this
  });
});
