// Wix page code for every page that holds the custom element. Give the element the ID acpSite.
import { submitLead } from 'backend/leads.web';

$w.onReady(() => {
  const site = $w('#acpSite');
  site.on('acp-lead', async (event) => {
    const { id, lead } = event.detail;
    let ok = false;
    try { ok = (await submitLead(lead)).ok; } catch (e) { console.error(e); }
    site.setAttribute('lead-result', JSON.stringify({ id, ok })); // the form shows "Got it" only after this
  });
});
