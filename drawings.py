# Moving illustrations for the articles. Use one with ('fig', 'name') in articles.py. Styles: "Article drawings" in acp.css.
def lb(x, y, t, c=''): return f'<span class="ilb {c}" style="left:{x}%;top:{y}%">{t}</span>'
def tg(a, b, ta, tb): return f'<div class="tg"><div class="tb2" role="group" aria-label="Choose what to show"><button type="button" aria-pressed="true">{a}</button><button type="button" aria-pressed="false">{b}</button></div><p class="on">{ta}</p><p>{tb}</p></div>'
def box(kind, title, inner, cap=''): return f'<figure class="il il-{kind}" data-il="{kind}"><h3>{title}</h3>{inner}' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'

RANGES = [('Simple gunite pool', 45, 65, '$45,000 to $65,000'), ('Pool with a spa', 65, 125, '$65,000 to $125,000'), ('Custom pool, upgraded features', 100, 175, '$100,000 to $175,000'), ('Large project, premium finishes', 175, 220, '$175,000 and up')]  # also drawn in the menu

def cost():
    r = ''.join(f'<li style="--i:{i};--a:{a / 2.2:.2f}%;--w:{(b - a) / 2.2:.2f}%"{" class=open" if b == 220 else ""}><b>{n}</b><span>{v}</span><i></i></li>' for i, (n, a, b, v) in enumerate(RANGES))
    return box('cost', 'What Houston builders publish', f'<ul class="bars">{r}</ul><div class="ax" aria-hidden="true">' + ''.join(f'<span style="left:{k / 2.2:.2f}%">{"$" + str(k) + "k" if k else "$0"}</span>' for k in (0, 50, 100, 150, 200)) + '</div>', 'Ranges from Houston-area builders\u2019 own price pages, 2026.')

def time():
    m = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
    rows = [('Design', 1, 3, 'd'), ('Approvals', 2, 5, 'p'), ('Build', 5, 9, 'b'), ('Swim', 9, 11, 's')]
    return box('time', 'One way to make Memorial Day', '<div class="cal"><div class="ms" aria-hidden="true">' + ''.join(f'<span>{x}</span>' for x in m) + '</div>' + ''.join(f'<div class="cr2"><i class="{c}" style="grid-column:{a}/{b};--i:{i}"><span>{n}</span></i></div>' for i, (n, a, b, c) in enumerate(rows)) + '</div>', 'Design in October and November, approvals through January, build February to May, swim in June. Every yard is different, so ask for dates of your own.')

def fence():
    pick = ''.join(f'<rect x="{x}" y="98" width="8" height="190" rx="3"/>' for x in range(40, 500, 24) if not 262 <= x <= 350)
    gate = ''.join(f'<rect x="{x}" y="98" width="8" height="186" rx="3"/>' for x in range(268, 356, 20))
    svg = f'''<svg viewBox="0 0 760 360" aria-hidden="true"><defs><linearGradient id="fw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd0e2"/><stop offset="1" stop-color="#17799c"/></linearGradient></defs>
<path d="M0 288H760V360H0Z" fill="#0b2338"/><path class="wv" d="M40 250Q90 240 140 250T240 250T340 250T440 250T510 250V288H40Z" fill="url(#fw)"/>
<g fill="#dfe9ee"><rect x="34" y="112" width="222" height="7"/><rect x="34" y="262" width="222" height="7"/><rect x="362" y="112" width="140" height="7"/><rect x="362" y="262" width="140" height="7"/>{pick}<rect x="252" y="88" width="11" height="200" rx="3"/><rect x="360" y="88" width="11" height="200" rx="3"/></g>
<g class="gate" fill="#8fe3ec"><rect x="265" y="112" width="92" height="7"/><rect x="265" y="262" width="92" height="7"/>{gate}<circle cx="349" cy="142" r="7" fill="#fff"/></g>
<g class="meas" stroke="#fff" stroke-width="2" fill="none"><path d="M16 98V288M8 98H24M8 288H24"/><path d="M506 322H668M506 314V330M668 314V330"/></g>
<circle class="ball" cx="448" cy="272" r="13" fill="#fff"/>
<g fill="#5d7c90"><rect x="670" y="226" width="62" height="62" rx="8"/><rect x="684" y="186" width="34" height="46" rx="10" fill="#7f9daf"/></g></svg>'''
    return box('fence', 'What the inspector looks for', '<div class="st">' + svg + lb(2.1, 17, '1', 'no') + lb(41, 15, '2', 'no') + lb(59, 57, '3', 'no') + lb(77.4, 96, '4', 'no') + '</div><ol class="key"><li>At least 48 inches tall</li><li>Gate closes and latches by itself</li><li>No gap a 4-inch ball fits through</li><li>36 inches clear of the pool equipment</li></ol>', 'Drawn for a typical residential fence. Your permit office has the final say.')

def clay():
    svg = '''<svg viewBox="0 0 760 380" aria-hidden="true"><defs><linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd9e8"/><stop offset="1" stop-color="#136b8f"/></linearGradient><clipPath id="cg"><path class="gd" d="M0 100H760V380H0Z"/></clipPath></defs>
<g class="rain" stroke="#9fe0ee" stroke-width="3" stroke-linecap="round">''' + ''.join(f'<path d="M{x} {y}l-5 16" style="--i:{(x * 7) % 10}"/>' for x, y in [(40, 14), (95, 40), (150, 10), (205, 44), (560, 12), (612, 42), (668, 8), (724, 36)]) + '''</g>
<path class="gd dirt" d="M0 100H760V380H0Z"/><g clip-path="url(#cg)"><g class="cracks" fill="none" stroke="#2c1a12" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M48 92l10 52-14 40 12 46"/><path d="M58 146l26 22"/><path d="M118 92l-8 40 16 46-10 34"/><path d="M182 92l8 60-12 34 6 60"/><path d="M178 184l-26 24"/><path d="M590 92l-10 56 14 44-8 50"/><path d="M646 92l10 44-14 50 8 28"/><path d="M642 186l28 22"/><path d="M712 92l-8 54 14 38-10 60"/></g><g class="wetmarks" fill="#8fc4d2">''' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in [(60, 160, 5), (120, 220, 7), (90, 290, 5), (180, 180, 5), (160, 330, 6), (600, 170, 6), (660, 230, 7), (710, 160, 5), (690, 310, 6), (620, 330, 5), (330, 350, 6), (440, 356, 5)]) + '''</g></g>
<g class="slabs" fill="#e6ecee"><rect class="s1" x="96" y="86" width="126" height="14" rx="3"/><rect class="s2" x="538" y="86" width="126" height="14" rx="3"/></g>
<path d="M222 82H538V210Q538 312 436 312H324Q222 304 222 210Z" fill="#c9d4d9"/><path d="M240 96H520V206Q520 294 432 294H328Q240 288 240 206Z" fill="url(#cw)"/><path d="M240 96H520V206Q520 294 432 294H328Q240 288 240 206Z" fill="none" stroke="#5a7484" stroke-width="2.5" stroke-dasharray="3 9" transform="translate(-9 -7) scale(1.024 1.028)"/>
<g class="push" fill="none" stroke="#ffc985" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M150 196h54m-16-14 16 14-16 14"/><path d="M610 196h-54m16-14-16 14 16 14"/><path d="M380 372v-42m-14 14 14-14 14 14"/></g></svg>'''
    return box('clay', 'Drag from drought to downpour', '<div class="st">' + svg + '</div><label class="rg"><span>Dry</span><input type="range" min="0" max="100" value="12" aria-label="How wet the clay is"><span>Soaked</span></label><p class="say" aria-live="polite">When clay dries out it shrinks, cracks open and pulls away from the shell.</p>')

def bucket():
    svg = '''<svg viewBox="0 0 760 340" aria-hidden="true"><defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62cfe1"/><stop offset="1" stop-color="#12658a"/></linearGradient></defs>
<path d="M0 60H150V340H0Z" fill="#c9d4d9"/><path d="M0 60H168V80H0Z" fill="#e6ecee"/><g class="plv"><path class="wv" d="M150 122Q200 114 250 122T350 122T450 122T550 122T650 122T770 122V420H150Z" fill="url(#bw)"/></g>
<path d="M150 236H470V286H760V340H150Z" fill="#aebdc5"/>
<path d="M268 74H412L396 236H284Z" fill="#0c2740" stroke="#e6ecee" stroke-width="7" stroke-linejoin="round"/><clipPath id="bk"><path d="M274 78H406L391 231H289Z"/></clipPath><g clip-path="url(#bk)"><g class="blv"><path class="wv" d="M250 122Q275 116 300 122T350 122T400 122T450 122V360H250Z" fill="#8fe3ec"/></g></g>
<path d="M150 122H760" stroke="#ffc985" stroke-width="4" stroke-dasharray="12 9"/><path d="M270 76Q340 6 410 76" fill="none" stroke="#e6ecee" stroke-width="5"/>
<g class="leak" fill="#17799c"><circle cx="120" cy="250" r="8"/><circle cx="92" cy="266" r="6"/><circle cx="66" cy="286" r="5"/></g></svg>'''
    return box('bucket', 'The bucket test, a day later', '<div class="st">' + svg + lb(82, 28, 'Where both started') + '</div>' + tg('Just evaporation', 'Probably a leak', 'The bucket and the pool dropped by the same amount. That\u2019s the sun.', 'The pool dropped further than the bucket. Water is getting out somewhere.'))

def freeze():
    svg = '''<svg viewBox="0 0 760 350" aria-hidden="true"><path d="M0 300H760V350H0Z" fill="#0b2338"/><rect x="60" y="284" width="650" height="18" rx="4" fill="#a9b9c2"/>
<g fill="none" stroke-linejoin="round"><g stroke="#dfe9ee" stroke-width="22"><path d="M0 236H140"/><path d="M196 184V110H318"/><path d="M438 160H540"/><path d="M640 236H760"/></g><g class="flow" stroke="#33b3d1" stroke-width="12"><path d="M0 236H140"/><path d="M196 184V110H318"/><path d="M438 160H540"/><path d="M640 236H760"/></g></g>
<rect x="128" y="186" width="92" height="98" rx="14" fill="#5d7c90"/><rect x="138" y="170" width="60" height="24" rx="8" fill="#9fb6c3"/><rect x="216" y="208" width="66" height="58" rx="12" fill="#3f5d71"/><g class="fan"><circle cx="250" cy="237" r="18" fill="#22394a"/><path d="M250 222v30M235 237h30" stroke="#8fe3ec" stroke-width="5" stroke-linecap="round"/></g>
<path d="M314 110Q314 56 378 56T442 110V284H314Z" fill="#7f9daf"/><rect x="306" y="146" width="144" height="14" rx="5" fill="#dfe9ee"/><g class="air"><rect x="368" y="36" width="20" height="24" rx="4" fill="#ffc985"/><path d="M362 26l-10-12M378 22V6M394 26l10-12" stroke="#ffc985" stroke-width="4" stroke-linecap="round"/></g>
<rect x="528" y="122" width="126" height="162" rx="12" fill="#5d7c90"/><path d="M546 146h90M546 160h90M546 174h90" stroke="#3f5d71" stroke-width="5"/><circle class="lamp" cx="591" cy="216" r="11"/>
<g class="plugs" fill="#ffc985"><circle cx="150" cy="270" r="9"/><circle cx="378" cy="270" r="9"/><circle cx="560" cy="270" r="9"/></g><g class="drip" fill="#8fe3ec"><circle cx="150" cy="288" r="6"/><circle cx="378" cy="288" r="6"/><circle cx="560" cy="288" r="6"/></g>
<g class="snow" fill="#fff">''' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" style="--i:{i}"/>' for i, (x, y, r) in enumerate([(40, 30, 4), (120, 80, 3), (260, 26, 4), (500, 40, 4), (566, 80, 3), (690, 34, 4), (724, 120, 3), (60, 140, 3)])) + '</g></svg>'
    return box('freeze', 'Two freezes, two plans', '<div class="st">' + svg + lb(26, 93, 'Pump') + lb(49.7, 93, 'Filter') + lb(77.7, 93, 'Heater') + '</div>' + tg('Power on', 'Power out', 'Pump running, every valve open, water moving through every pipe until it warms up.', 'Breakers off, air relief open, and the drain plugs out so the water can leave.'))

FIGS = {f.__name__: f for f in (cost, time, fence, clay, bucket, freeze)}
