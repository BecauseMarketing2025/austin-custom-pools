// Wix backend file: backend/leads.web.js
// Saves a quote request in the CMS collection "Leads". Create that collection first with these text fields:
// project, features, firstName, lastName, email, phone, message, page. Then add a Wix automation that emails Austin on each new item.
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';

const LIMITS = { project: 60, features: 300, firstName: 60, lastName: 60, email: 120, phone: 30, message: 1500, page: 120 };

export const submitLead = webMethod(Permissions.Anyone, async (raw) => {
  const lead = {};
  for (const [k, max] of Object.entries(LIMITS)) lead[k] = String((raw && raw[k]) || '').trim().slice(0, max);
  if (!lead.firstName || !lead.lastName || lead.phone.length < 7 || !/^\S+@\S+\.\S+$/.test(lead.email)) return { ok: false };
  await wixData.insert('Leads', lead, { suppressAuth: true });
  return { ok: true };
});
