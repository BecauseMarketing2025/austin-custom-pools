"""Services on Home. One photo lies on the water, stands up, splits into slabs, and each slab turns over to a service."""
SERVICES = [('New pools', 'Designed around your home, your yard and how you live.', 'new-construction.html', 'mod', 'A long lit pool set in a grid of pavers'),
 ('Pool remodels', 'We bring a tired pool back, or redesign it completely.', 'remodel.html', 'a4', 'A remodeled pool with a raised stone wall and spa'),
 ('3D design', 'Walk around your backyard before we dig.', '3d-designs.html', None, 'A backyard pool in the 3D designer'),
 ('Water, fire and light', 'Waterfalls, fire bowls and color lighting.', 'features.html', 'firebowls', 'Fire bowls beside a pool at night'),
 ('Outdoor living', 'Pergolas, paver decks and outdoor kitchens.', 'features.html#structures', 'kitchen', 'A covered outdoor kitchen beside a pool')]
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def services(pic, url):
    def back(k, alt):
        return pic(k, alt, 1800, 1200, '(max-width:900px) 92vw,42vw') if k else f'<img data-a="yard-2.jpg" alt="{alt}">'
    b = ''.join(f'<a class="sl sl{i}" href="{h}" style="--i:{i}"><span class="sf" aria-hidden="true"><i></i></span><span class="sb">{back(k, a)}<span class="sx"><b>{n}</b><span>{d}</span></span><u>{ARROW}</u></span></a>' for i, (n, d, h, k, a) in enumerate(SERVICES))
    return f'''<section class="svc" aria-labelledby="svh" style="--ph:url({url('lake2', 2000, 1333)})"><canvas aria-hidden="true"></canvas><div class="pin"><div class="wrap"><h2 id="svh">What we build.</h2><div class="slabs">{b}</div></div></div></section>'''
