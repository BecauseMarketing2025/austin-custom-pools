"""Austin's story on Home. One pool, cut open, that fails and is then rebuilt as you scroll."""
IN = 'M180 292V424Q180 452 210 452H396C500 452 540 640 640 640H776Q822 640 822 594V292Z'
SH = 'M180 292V424Q180 452 210 452H396C500 452 540 640 640 640H776Q822 640 822 594V292'
CRACK = 'M470 474l14 17l-9 13l19 12l-6 17l20 10l-7 18'
def palm(x, y, s, lean):
    f = ''.join(f'<path d="M0 0Q{int(a*46)} {int(-34+abs(a)*18)} {int(a*88)} {int(14+abs(a)*22)}Q{int(a*44)} {int(-12+abs(a)*14)} 0 0Z"/>' for a in (-1,-.72,-.3,.32,.74,1)) + '<path d="M0 0Q-10 -44 -34 -66Q-4 -42 0 0Z"/><path d="M0 0Q12 -42 40 -60Q12 -34 0 0Z"/>'
    return f'<g transform="translate({x} {y}) scale({s})"><path class="tk" d="M-7 0Q{lean} -90 {lean*1.6:.0f} -176L{lean*1.6+8:.0f} -176Q{lean+13} -90 9 0Z"/><g class="fr" transform="translate({lean*1.6+4:.0f} -176)">{f}</g></g>'
WAVE = 'M-200 0' + ''.join('q25 -7 50 0t50 0' for _ in range(13)) + 'V420H-200Z'
SVG = f'''<svg class="cut" viewBox="0 0 1000 860" role="img" aria-label="A pool cut open from the side. It cracks and leaks, then it is rebuilt with steel, a new shell, clear water and lights.">
<defs><clipPath id="ci"><path d="{IN}"/></clipPath><clipPath id="cg"><rect x="0" y="292" width="1000" height="568"/></clipPath>
<radialGradient id="ge" cx=".5" cy=".28" r=".62"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="me"><rect width="1000" height="860" fill="url(#ge)"/></mask>
<mask id="mr" maskUnits="userSpaceOnUse" x="0" y="200" width="1000" height="600"><g fill="none"><path d="{SH}" stroke="#fff" stroke-width="46"/><path d="{SH}" stroke="#000" stroke-width="37"/><path d="{SH}" stroke="#fff" stroke-width="58" stroke-dasharray="4 24"/></g></mask><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2f2c"/><stop offset=".3" stop-color="#2b2a30"/><stop offset="1" stop-color="#0c1d30"/></linearGradient>
<linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe0f2"/><stop offset=".35" stop-color="#1f9ed0"/><stop offset="1" stop-color="#0b4f8f"/></linearGradient>
<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f8274"/><stop offset="1" stop-color="#1d3f3f"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#b8f4ff" stop-opacity=".85"/><stop offset="1" stop-color="#58d6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="gm"><stop offset="0" stop-color="#6fc3e6" stop-opacity=".55"/><stop offset="1" stop-color="#6fc3e6" stop-opacity="0"/></radialGradient>
<radialGradient id="gu"><stop offset="0" stop-color="#ffb45e" stop-opacity=".9"/><stop offset="1" stop-color="#ffb45e" stop-opacity="0"/></radialGradient></defs>
<g mask="url(#me)"><rect y="292" width="1000" height="568" fill="url(#gs)"/><g class="ly"><path d="M0 372Q240 356 480 376T1000 366"/><path d="M0 520Q260 540 520 516T1000 530"/><path d="M0 690Q240 672 520 694T1000 682"/></g><g class="pb">{''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.6:.0f}"/>' for x,y,r in [(70,430,11),(118,590,8),(90,700,13),(300,560,9),(250,690,12),(410,740,10),(560,760,14),(700,730,9),(905,600,12),(940,460,8),(880,720,10),(350,640,7),(140,500,6)])}</g></g>
<g class="wet"><ellipse cx="545" cy="672" rx="250" ry="120" fill="url(#gm)"/><ellipse cx="900" cy="470" rx="95" ry="86" fill="url(#gm)"/></g>
<g class="yard">{palm(90,292,1.15,-10)}{palm(918,292,.95,12)}<circle class="up" cx="90" cy="250" r="92" fill="url(#gu)"/><circle class="up" cx="920" cy="252" r="80" fill="url(#gu)"/></g>
<g class="sh old"><path d="{SH}"/></g>
<g class="sh new" pathLength="1"><path class="a" d="{SH}" pathLength="1"/></g><g class="cst" mask="url(#mr)"><path d="{SH}" pathLength="1"/></g>
<path d="{IN}" fill="#0a1c2c"/>
<g clip-path="url(#ci)"><g class="wt o"><path class="wv" d="{WAVE}" fill="url(#gd)"/></g><g class="wt n"><path class="wv" d="{WAVE}" fill="url(#gw)"/><path class="wv b" d="{WAVE}" fill="#9ff3ff" opacity=".16"/><g class="ray">{''.join(f'<path d="M{x} -20L{x-70} 420H{x-20}Z"/>' for x in (300,420,500,640,720,800))}</g></g>
<g class="lt"><circle cx="820" cy="486" r="330" fill="url(#gl)"/><circle cx="182" cy="386" r="190" fill="url(#gl)"/></g></g>
<path class="lip" d="M120 292H180M822 292H882"/><path class="cop" d="M112 284h82a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-82zM808 284h82v18h-82a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z"/><path class="dk1" d="M0 293h112M890 293h110"/>
<g class="pipe"><path d="M852 420H900V520H1000"/><g class="dr"><path d="M900 470l-6 60"/><path d="M900 470l5 74"/></g></g>
<g class="cr"><path class="c1" d="{CRACK}" pathLength="1"/><path class="c1" d="M494 516l-15 9l-3 12M508 543l16 3l9 11" pathLength="1"/><g class="dr"><path d="M500 566q-10 60 -4 130"/><path d="M506 566q22 58 26 128"/><path d="M503 566q6 70 10 160"/></g></g>
<g class="jet"><path d="M194 288Q270 150 352 300"/><path d="M194 288Q300 120 420 300"/><path d="M194 288Q330 90 488 300"/></g>
<g class="tag t1"><path d="M486 512L360 600"/><circle cx="486" cy="512" r="6"/><text x="350" y="607" text-anchor="end">Cracked</text></g>
<g class="tag t2"><path d="M900 470L856 372"/><circle cx="900" cy="470" r="6"/><text x="846" y="364" text-anchor="end">Leaking</text></g>
<g class="tag t3"><path d="M560 612L520 716"/><circle cx="560" cy="612" r="6"/><text x="520" y="742" text-anchor="middle">Steel, tied in one cage</text></g>
<g class="tag t4"><path d="M166 420L112 520"/><circle cx="166" cy="420" r="6"/><text x="112" y="546" text-anchor="middle">New shell</text></g>
</svg>'''
STEPS = [('It started with repairs.', 'Austin Werner has been in the pool business since 1992. He was the lead licensed repair technician for one of the largest pool service companies in Houston.'),
 ('He saw how pools fail.', 'What cracked. What leaked. What homeowners wished someone had told them.'),
 ('Then a friend wanted one built right.', 'A childhood friend asked Austin to build the pool. After that, people started asking for his number.')]
def story(pic):
    steps = ''.join(f'<div class="oyb"><h2>{h}</h2><p class="lead">{p}</p></div>' for h, p in STEPS)
    return f'''<section class="oy" aria-label="Austin\u2019s story"><div class="pin"><div class="wrap"><div class="oyt">{steps}<div class="oyb"><h2>From our family to your backyard.</h2><p class="lead">Austin Custom Pools is family owned and operated. Austin designs with you, runs the crews and checks the work himself.</p><a class="btn b" href="about-us.html">Read Austin\u2019s story</a></div><div class="oyr" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="oyv">{SVG}<figure>{pic('family','Austin Werner with his family',1306,792,'(max-width:900px) 92vw,46vw')}</figure></div></div></div></section>'''
