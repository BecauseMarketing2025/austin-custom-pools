// Wix backend/routers.js. Serves /blog/<slug> for every article listed in blog.json on GitHub,
// with its own search title, description and picture. New articles need no change here.
import { ok, notFound, WixRouterSitemapEntry } from 'wix-router';
import { fetch } from 'wix-fetch';

const LIST = 'https://becausemarketing2025.github.io/austin-custom-pools/blog.json';
const SITE = 'https://www.austincustompools.net/blog/';
const PAGE = 'blog-page';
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
  const p = (await posts()).find((x) => x.slug === request.path[0]);
  if (!p) return notFound();
  return ok(PAGE, p, {
    title: p.title, description: p.description, noIndex: false,
    metaTags: { 'og:title': p.title, 'og:description': p.description, 'og:image': p.image, 'og:type': 'article', 'og:url': SITE + p.slug, 'article:published_time': p.date },
  });
}

export async function blog_SiteMap() {
  return (await posts()).map((p) => {
    const e = new WixRouterSitemapEntry(p.slug);
    Object.assign(e, { pageName: PAGE, url: '/blog/' + p.slug, title: p.title });
    return e;
  });
}
