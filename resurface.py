"""The pool resurfacing page. build.py serves it at /pools/pool-resurfacing-houston-tx through the same Wix router as the town pages
(any slug in site/areas.json ending in -tx works, so nothing changes in Wix). Not a town: keep it out of AREAS.
Lifespans and costs come from the pages in SRC and are national. Never show them as Austin's prices."""
from resurface_art import how
SLUG = 'pool-resurfacing-houston-tx'
TITLE = 'Pool Resurfacing & Replastering in Houston | Austin Custom Pools'
DESC = 'Pool resurfacing in Houston: how to tell when plaster is done, how plaster, quartz and pebble finishes compare, what sets the cost, and how the work goes.'
IMG, ALT = 'rock2', 'Freeform pool with a tanning ledge and boulders'
SRC = [('Pebble Tec: plaster and pebble compared', 'https://pebbletec.com/more-to-explore/plaster-vs-pebble-swimming-pool-finishes-differences-that-matter/'),
       ('River Pools: interior finishes for concrete pools', 'https://www.riverpoolsandspas.com/blog/best-interior-finish-for-concrete-pool'),
       ('Bob Vila: pool resurfacing cost', 'https://www.bobvila.com/articles/pool-resurfacing-cost'),
       ('HomeAdvisor: pool resurfacing cost', 'https://www.homeadvisor.com/cost/swimming-pools-hot-tubs-and-saunas/pool-resurfacing'),
       ('This Old House: tips for pool resurfacing', 'https://www.thisoldhouse.com/pools/tips-for-pool-resurfacing')]
SIGNS = [('It scrapes', 'Swimmers come out with sore toes, and the walls feel like sandpaper.'),
         ('Stains that stay', 'The water is balanced and the pool is clean, but the marks don\u2019t brush off.'),
         ('It sounds hollow', 'Tapping the wall gives a dull, empty sound where the plaster has let go of the shell.'),
         ('Bare patches', 'Pieces are flaking off, or you can see gray concrete through the finish.'),
         ('Algae keeps coming back', 'Worn plaster is porous, so algae has somewhere to hide from the brush.'),
         ('It was patched before', 'Old patches are showing through or lifting at the edges.')]
FINISH = (['Finish', 'How it feels', 'How long it tends to last', 'Good for'],
          [['Plaster', 'Smooth at first, rougher with age', 'About 5 to 15 years', 'The lowest price and a classic look'],
           ['Quartz', 'Lightly textured', 'About 12 years', 'More color and wear than plain plaster'],
           ['Pebble', 'From natural pebble to nearly smooth', '15 to 20 years or more', 'Staying put for a long time'],
           ['Tile', 'Smooth and easy to clean', '20 years or more', 'Showpiece pools, at the highest price']])
STEPS = [('We look before we quote', 'Austin checks the shell, tile, coping, plumbing and equipment, so a bigger problem doesn\u2019t end up under a new finish.'),
         ('We drain it safely', 'Houston\u2019s wet ground can push an empty shell up out of place. Please don\u2019t drain the pool yourself to take a look.'),
         ('We take off what\u2019s failing', 'Loose plaster comes off and the surface gets roughened, so the new finish has something to hold on to.'),
         ('We fix what\u2019s underneath', 'Cracks, fittings and loose tile are easiest to deal with while the pool is empty.'),
         ('The new finish goes on', 'Then the pool is filled without stopping, because a pause can leave a ring at the waterline.'),
         ('We get you started', 'The first weeks of water care matter most. We show you what to do, and it\u2019s all written down in <a href="pool-school.html">Pool School</a>.')]
COST = [('Size and depth', 'Finish is priced by the surface it covers. A deep end and a spa add more than you\u2019d think.'),
        ('The finish you pick', 'Plaster costs least, pebble costs more, and tile costs several times more.'),
        ('What\u2019s under the old one', 'A sound shell keeps things simple. Cracks and hollow spots take more work.'),
        ('What you change with it', 'Waterline tile, coping, lights and drains are easiest to replace while the pool is empty.')]
ASK = [('Do you do resurfacing on its own?', 'Yes. We can give the pool a new finish and leave the rest as it is. If you\u2019d like new tile, coping or lights too, we\u2019ll price each one separately.'),
       ('What does it cost to resurface a pool in Houston?', 'Published national averages run from about $6,500 to $11,000, and larger or more damaged pools go higher. Those aren\u2019t our prices. Yours depends on the four things above, so <a href="#quote">ask us for a real number</a>.'),
       ('Is resurfacing the same as replastering?', 'Nearly. Replastering means putting plaster back. Resurfacing means any new finish, including quartz and pebble. Some people call it refinishing.'),
       ('Can you put pebble over old plaster?', 'It depends on how well the old plaster is holding on. If it sounds hollow or it\u2019s flaking, it has to come off first. A new finish is only as good as what it\u2019s stuck to.'),
       ('Should I resurface or remodel?', 'If you like the pool and only the surface is worn, resurface it. If you\u2019d also change the shape, the ledge or the deck, <a href="remodel.html">do it as one remodel</a>, so the pool is only emptied once.'),
       ('When is the best time?', 'The cooler months, if you can plan ahead. You miss less swimming, and the pool is ready when it warms up.'),
       ('Where do you work?', 'All over Greater Houston, including <a href="kingwood-tx.html">Kingwood</a>, <a href="atascocita-humble-tx.html">Atascocita and Humble</a>, <a href="spring-tx.html">Spring</a>, <a href="conroe-tx.html">Conroe</a> and <a href="pools.html">more than a dozen other areas</a>.')]
# one open at a time: details that share a name close each other (acp.js covers older browsers). Town pages and Remodel use it too.
def faq(xs, n): return '<div class="fq rv" style="--d:1">' + ''.join(f'<details name="fq-{n}"{" open" if i == 0 else ""}><summary><h3>{t}</h3></summary><p>{x}</p></details>' for i, (t, x) in enumerate(xs)) + '</div>'
def page(pic, block, compare, quote, ldj):
    can = 'https://www.austincustompools.net/pools/' + SLUG
    ld = ldj({'@context': 'https://schema.org', '@type': 'Service', 'name': 'Pool resurfacing and replastering in Houston, TX', 'serviceType': 'Swimming pool resurfacing', 'description': DESC, 'url': can, 'provider': {'@id': 'https://www.austincustompools.net/#business'}, 'areaServed': {'@type': 'City', 'name': 'Houston, TX'}}) + ldj({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Pool remodels', 'item': 'https://www.austincustompools.net/remodel'}, {'@type': 'ListItem', 'position': 2, 'name': 'Pool resurfacing', 'item': can}]})
    def rows(xs, cls='okl', tag='ul'): return f'<{tag} class="{cls}">' + ''.join(f'<li class="rv" style="--d:{i % 3}"><h3>{t}</h3><p>{x}</p></li>' for i, (t, x) in enumerate(xs)) + f'</{tag}>'
    src = '; '.join(f'<a href="{u}" target="_blank" rel="noopener">{t}</a>' for t, u in SRC)
    return (f'<section class="ph ah town">{pic(IMG, ALT, 2400, 1600, lazy=False)}<div class="wrap"><nav class="cr" aria-label="Breadcrumb"><a href="remodel.html">Pool remodels</a></nav><h1><span class="ln"><span style="--i:0">Pool resurfacing in Houston.</span></span></h1><p class="lead fadein">Rough, stained or flaking plaster? A new finish makes an old pool feel like yours again.</p><p class="row fadein"><a class="btn a" href="#quote">Get a free quote</a><a class="btn b" href="#finishes">Compare finishes</a></p></div></section>'
      f'<section class="light"><div class="wrap pad"><div class="two"><h2 class="rv">When the surface is done.</h2><div class="txt rv" style="--d:1"><p class="lead">Every plaster finish wears out. The water slowly eats at it, and it goes from smooth to rough to patchy. The pool under it is often fine.</p><p>Austin spent years repairing Houston pools before he built one, so he starts by working out what the pool really needs. If that\u2019s only a repair, he\u2019ll tell you.</p><p>We take on resurfacing as a job of its own. You don\u2019t have to remodel the whole pool to get a new surface.</p></div></div>{rows(SIGNS, "okl c3")}</div></section>'
      f'<section class="light" id="finishes"><div class="wrap two" style="padding-bottom:clamp(84px,11vw,176px)"><div class="rv"><h2>Plaster, quartz, pebble or tile?</h2><p class="lead" style="margin-top:20px">Water care matters as much as the material. Any finish wears out early in water that\u2019s out of balance.</p></div><div class="rv" style="--d:1">{block(("tb", *FINISH))}<p class="srcs">Typical lifespans, checked in December 2026 with {src}. Sellers\u2019 estimates run on the hopeful side, so use them to compare.</p></div></div></section>'
      + how(STEPS) +
      f'<section class="light"><div class="wrap pad rem"><div class="rv"><h2>New surface, new pool.</h2><p class="lead">These are remodels we\u2019ve finished around Houston. Drag to compare.</p><p style="margin-top:26px"><a class="tl" href="remodel.html">See what else we can change</a></p></div>{compare()}</div>'
      f'<div class="wrap two" style="padding-bottom:clamp(84px,11vw,176px)"><h2 class="rv">What sets the price.</h2>{faq(COST, "price")}</div></section>'
      f'<section class="light"><div class="wrap pad two" style="padding-top:0"><h2 class="rv">Good questions.</h2><div class="qa">' + faq(ASK, 'ask') + '<p class="fqn">Still not sure? Here are <a href="blog-signs-your-pool-needs-a-remodel.html">seven signs a pool is ready for a remodel</a>, or call <a href="tel:2813247200">281-324-7200</a>.</p></div></div></section>' + ld + quote('blue2'))
