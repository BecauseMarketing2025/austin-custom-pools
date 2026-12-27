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
