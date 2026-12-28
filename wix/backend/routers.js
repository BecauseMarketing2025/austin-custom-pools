// Wix backend/routers.js. Serves /blog and /blog/<slug> for every article listed in blog.json on GitHub,
// with its own search title, description and picture. New articles need no change here.
import { ok, notFound, WixRouterSitemapEntry } from 'wix-router';
import { fetch } from 'wix-fetch';

const LIST = 'https://becausemarketing2025.github.io/austin-custom-pools/blog.json';
const SITE = 'https://www.austincustompools.net/blog/';
const PAGE = 'Blog Article';
const INDEX = {
  slug: '', title: 'Pool Blog: Cost, Permits and Care in Houston | Austin Custom Pools',
  description: 'Straight answers on pool cost, permits, timelines, clay soil, remodels and freeze protection for Houston homeowners, from Austin Custom Pools.',
  image: 'https://static.wixstatic.com/media/39d051_a89db1032dd340599ec768fb9d9745c5~mv2.jpg/v1/fill/w_1200,h_630,al_c,q_82,enc_auto/acp.jpg',
};
let kept = null, at = 0;

async function posts() {
  if (kept && Date.now() - at < 300000) return kept;
  try {
    const r = await fetch(LIST, { method: 'get' });
    if (r.ok) { kept = await r.json(); at = Date.now(); }
  } catch (e) { console.error(e); }
  return kept || [];
}

export async function blog_Router(request) {
  const slug = request.path[0] || '';
  const p = slug === '' ? INDEX : (await posts()).find((x) => x.slug === slug);
  if (!p) return notFound();
  return ok(PAGE, p, {
    title: p.title, description: p.description, noIndex: false,
    metaTags: { 'og:title': p.title, 'og:description': p.description, 'og:image': p.image, 'og:type': slug ? 'article' : 'website', 'og:url': (SITE + slug).replace(/\/$/, '') },
  });
}

export async function blog_SiteMap() {
  return [INDEX, ...(await posts())].map((p) => {
    const e = new WixRouterSitemapEntry(p.slug || 'blog');
    Object.assign(e, { pageName: PAGE, url: p.slug ? '/blog/' + p.slug : '/blog', title: p.title });
    return e;
  });
}

// /pools and /pools/<town>-tx: every page in areas.json on GitHub (written by build.py from areas.py).
// The entry with an empty slug is the "Areas we serve" page. New towns need no change here.
const AREAS = 'https://becausemarketing2025.github.io/austin-custom-pools/areas.json';
const AREA_SITE = 'https://www.austincustompools.net/pools';
const AREA_PAGE = 'Area Page';
let areasKept = null, areasAt = 0;

async function areas() {
  if (areasKept && Date.now() - areasAt < 300000) return areasKept;
  try {
    const r = await fetch(AREAS, { method: 'get' });
    if (r.ok) { areasKept = await r.json(); areasAt = Date.now(); }
  } catch (e) { console.error(e); }
  return areasKept || [];
}

export async function pools_Router(request) {
  const slug = request.path[0] || '';
  const a = request.path.length > 1 ? null : (await areas()).find((x) => x.slug === slug);
  if (!a) return notFound();
  return ok(AREA_PAGE, a, {
    title: a.title, description: a.description, noIndex: false,
    metaTags: { 'og:title': a.title, 'og:description': a.description, 'og:image': a.image, 'og:type': 'website', 'og:url': slug ? AREA_SITE + '/' + slug : AREA_SITE },
  });
}

export async function pools_SiteMap() {
  return (await areas()).map((a) => {
    const e = new WixRouterSitemapEntry(a.slug || 'pools');
    Object.assign(e, { pageName: AREA_PAGE, url: a.slug ? '/pools/' + a.slug : '/pools', title: a.title });
    return e;
  });
}
