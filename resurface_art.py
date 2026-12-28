"""The "How it goes" drawing on the resurfacing page: one pool, cut open, that changes with each step as you scroll.
acp.js puts data-s (the step, 1 to 6) and the classes d2..d6 (every step reached so far) on the figure; acp.css (.rsf) does the rest."""
import random
from story import palm
SH = 'M130 176V300Q130 322 152 322H330C420 322 450 500 560 500H640Q684 500 684 456V176'
IN = SH + 'Z'
WAVE = 'M-200 0' + ''.join('q25 -6 50 0t50 0' for _ in range(12)) + 'V420H-200Z'
CAPS = ['Checking the shell, tile and equipment', 'Water out, with an eye on the ground', 'Old plaster comes off', 'Cracks, tile and fittings', 'New finish on, then straight to filling', 'Brushing and balancing the water']
_r = random.Random(7)
def _chip(i, x, y):
    s = _r.uniform(6, 12)
    return f'<path class="chp" style="--i:{i};--x:{_r.randint(-26, 34)}px;--r:{_r.randint(-200, 200)}deg" d="M{x} {y}l{s:.0f} {-s * .5:.0f}l{s * .7:.0f} {s * .7:.0f}l{-s:.0f} {s * .6:.0f}z"/>'
CHIPS = ''.join(_chip(i, x, y) for i, (x, y) in enumerate([(146, 210), (148, 262), (176, 306), (226, 306), (280, 306), (334, 308), (384, 336), (424, 382), (462, 430), (506, 468), (560, 484), (612, 484), (664, 470), (668, 400), (668, 330), (668, 262)]))
STAIN = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}"/>' for x, y, a, b in [(134, 246, 9, 26), (206, 320, 34, 8), (318, 320, 22, 7), (424, 392, 14, 15), (596, 498, 40, 9), (682, 330, 9, 34), (682, 430, 8, 18)])
def tiles(x, cls): return ''.join(f'<rect class="{cls}" style="--i:{i}" x="{x}" y="{180 + i * 15}" width="13" height="13" rx="1.5"/>' for i in range(3))
def up(x, y): return f'<path d="M{x} {y}V{y - 44}M{x - 11} {y - 32}L{x} {y - 46}L{x + 11} {y - 32}"/>'
SVG = f'''<svg viewBox="0 40 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><clipPath id="rsi"><path d="{IN}"/></clipPath>
<linearGradient id="rsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e3c60"/><stop offset="1" stop-color="#4b93ab"/></linearGradient>
<linearGradient id="rsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4638"/><stop offset=".4" stop-color="#3a302f"/><stop offset="1" stop-color="#1a2029"/></linearGradient>
<linearGradient id="rso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa596"/><stop offset="1" stop-color="#2d5752"/></linearGradient>
<linearGradient id="rsn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fe6f4"/><stop offset=".4" stop-color="#27a7d2"/><stop offset="1" stop-color="#0d5b98"/></linearGradient>
<radialGradient id="rsw"><stop offset="0" stop-color="#6fc3e6" stop-opacity=".75"/><stop offset="1" stop-color="#6fc3e6" stop-opacity="0"/></radialGradient>
<radialGradient id="rsl"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="#d2f8ff" stop-opacity=".85"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/></radialGradient></defs>
<rect width="800" height="180" fill="url(#rsk)"/><g class="plm">{palm(60, 176, .62, -8)}{palm(752, 176, .5, 10)}</g>
<rect y="172" width="800" height="470" fill="url(#rsg)"/><g class="lyr"><path d="M0 262Q200 248 400 266T800 258"/><path d="M0 400Q220 416 440 398T800 408"/><path d="M0 540Q200 526 420 546T800 536"/></g>
<g class="gw"><ellipse cx="250" cy="420" rx="190" ry="74" fill="url(#rsw)"/><ellipse cx="600" cy="572" rx="190" ry="62" fill="url(#rsw)"/><g>{up(180, 424)}{up(290, 424)}{up(540, 584)}{up(650, 584)}</g></g>
<path class="shl" d="{SH}"/><path d="{IN}" fill="#0b2133"/>
<g clip-path="url(#rsi)"><path class="rgh" d="{SH}"/>
<g class="wtr"><path class="wv o" d="{WAVE}" fill="url(#rso)"/><path class="wv n" d="{WAVE}" fill="url(#rsn)"/></g>
<g class="ray"><path d="M260 180L190 600H270L330 180Z"/><path d="M420 180L350 600H410L470 180Z"/><path d="M590 180L520 600H610L650 180Z"/></g>
<circle class="glw" cx="684" cy="372" r="270" fill="url(#rsl)"/>
<g class="old"><path d="{SH}" pathLength="100"/><g class="stn">{STAIN}</g></g>
<path class="new" d="{SH}" pathLength="100"/><path class="peb" d="{SH}"/>
<g class="tlo">{tiles(130, 'a')}{tiles(671, 'b')}</g><g class="tln">{tiles(130, 'a')}{tiles(671, 'b')}</g></g>
<g class="crk"><path d="M420 384l-11 7l5 10l-13 5l3 11"/><path d="M130 262l-12 5l3 10l-14 4"/><path d="M596 500l-6 10l10 6l-7 10"/></g>
<g class="fix"><path d="M398 384l18 12M392 398l18 12"/><path d="M116 256l4 16M106 262l4 18"/><path d="M584 508l20 2M584 520l20 2"/></g>
<circle class="lmp" cx="680" cy="372" r="9"/>
<path class="dck" d="M0 168H118M696 168H800"/><path class="cop" d="M106 162h40v13h-40zM668 162h40v13h-40z"/>
<g class="chs">{CHIPS}</g>
<g class="pmp"><path class="hs" d="M610 470C634 400 636 250 654 158Q660 132 694 132H800"/><path class="fl" d="M610 470C634 400 636 250 654 158Q660 132 694 132H800"/><rect x="584" y="462" width="46" height="26" rx="6"/></g>
<g class="hse"><path class="hs" d="M800 136H706Q664 136 654 176V208"/><path class="fl" d="M654 206V500"/></g>
<g class="tool scr"><path d="M-3 -8V-58" /><path class="hd" d="M-14 -10H8L4 4H-10Z"/></g>
<g class="tool spr"><path d="M0 -20Q4 -70 34 -92"/><path class="hd" d="M-6 -24H6L4 -12H-4Z"/><path class="mst" d="M0 -12L-20 10H20Z"/></g>
<g class="mag"><circle class="gls" r="40"/><circle r="40"/><path d="M28 28L62 62"/></g>
<g class="brs"><path d="M0 0L118 -330"/><path class="hd" d="M-34 -3H34V8H-34Z"/></g>
<g class="spk">{''.join(f'<path style="--i:{i}" d="M{x} {y - s}Q{x} {y} {x + s} {y}Q{x} {y} {x} {y + s}Q{x} {y} {x - s} {y}Q{x} {y} {x} {y - s}Z"/>' for i, (x, y, s) in enumerate([(220, 232, 13), (372, 262, 9), (508, 238, 14), (470, 360, 9), (602, 300, 11)]))}</g>
</svg>'''
def how(steps):
    caps = ''.join(f'<span>{c}</span>' for c in CAPS)
    li = ''.join(f'<li><b aria-hidden="true">{i + 1}</b><div><h3>{t}</h3><p>{x}</p></div></li>' for i, (t, x) in enumerate(steps))
    return f'<section class="near"><div class="wrap pad rsh"><div class="rsl"><h2 class="rv">How it goes.</h2><figure class="rsf" data-s="1">{SVG}<figcaption aria-hidden="true">{caps}</figcaption><div class="bar" aria-hidden="true">{"<i></i>" * len(steps)}</div></figure></div><ol class="rss">{li}</ol></div></section>'
