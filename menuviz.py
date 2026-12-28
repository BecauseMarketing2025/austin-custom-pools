# Designed pictures for the desktop menus, one per link where a pool photo says nothing. Styles: "Menu pictures" in acp.css.
# They are decoration (hidden from screen readers). Every figure repeats one from the page the link opens.
from drawings import RANGES


def vz(kind, inner): return f'<div class="vz v-{kind}">{inner}</div>'


def payment(loan, years, rate):
    i, n = rate / 1200, years * 12
    return f'${round(loan * i / (1 - (1 + i) ** -n)):,}'


def calc(loan=80000, years=20, rate=8.5):  # the calculator's own starting numbers
    def row(t, v, lo, hi, x): return f'<li style="--v:{(x - lo) / (hi - lo) * 100:.0f}%"><span>{t}</span><b>{v}</b><i></i></li>'
    return vz('calc', '<ul>' + row('Pool loan', f'${loan:,}', 20000, 250000, loan) + row('Term', f'{years} years', 5, 20, years) + row('Interest rate', f'{rate:.2f}%', 4, 16, rate) + f'</ul><p><b>{payment(loan, years, rate)}</b>a month<small>Example only</small></p>')


CB = '<strong>CBHOU</strong>'


def lenders(lyon, hfs):
    return vz('three', f'<div><span class="lyon"><img src="{lyon}" alt="" loading="lazy"></span><p>Terms up to 20 years</p></div><div><span class="hfs"><img src="{hfs}" alt="" loading="lazy"></span><p>Home improvement loans</p></div><div><span class="cb">{CB}</span><p>Dedicated pool loans</p></div>')


def lender(cls, src, big, small):
    return vz('one', f'<span class="{cls}">' + (f'<img src="{src}" alt="" loading="lazy">' if src else CB) + f'</span><p><b>{big}</b>{small}</p>')


def cost():
    r = ''.join(f'<li style="--i:{i};--a:{a / 2.2:.1f}%;--w:{(b - a) / 2.2:.1f}%"><span>{n.replace('Custom pool, upgraded features', 'Upgraded custom pool')}</span><b>{v}</b><i></i></li>' for i, (n, a, b, v) in enumerate(RANGES))
    return vz('cost', f'<ul>{r}</ul><small>Published Houston prices, 2026. Not a quote.</small>')


def compare():
    def col(t, c, xs): return f'<div class="{c}"><b>{t}</b><ul>' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul></div>'
    return vz('vs', col('Us', 'us', ['A 3D model', 'Permits first', 'Austin on site']) + col('The cut-rate bid', 'th', ['A flat sketch', 'Permits later', 'Whoever is free']))


def steps(): return vz('steps', '<ol><li>Design</li><li>Permits</li><li>The work</li></ol>')


def before(b, a): return vz('ba', f'<img src="{b}" alt="" loading="lazy"><img src="{a}" alt="" loading="lazy"><span>Before</span><span>After</span>')


def signs(photo): return vz('signs', f'<img src="{photo}" alt="" loading="lazy"><ul><li>Rough surface</li><li>Stains that won\u2019t brush off</li><li>Loose or missing tile</li></ul>')


def quote(t, who): return vz('quote', f'<p>\u201c{t}\u201d</p><span>{who}</span>')


STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5 1.3-7.1-5.2-5 7.100-.9z"/></svg>'


def stars(): return vz('stars', f'<div>{STAR * 5}</div><p>How did we do?</p>')


def water():  # the ranges and slider limits are the ones on Pool School
    def g(t, v, lo, hi, a, b): return f'<li style="--a:{(a - lo) / (hi - lo) * 100:.0f}%;--w:{(b - a) / (hi - lo) * 100:.0f}%"><span>{t}</span><b>{v}</b><i></i></li>'
    return vz('water', '<ul>' + g('Free chlorine', '2 to 3 ppm', 0, 10, 2, 3) + g('pH', '7.2 to 7.6', 6.6, 8.4, 7.2, 7.6) + g('Total alkalinity', '70 to 100 ppm', 40, 200, 70, 100) + '</ul>')
