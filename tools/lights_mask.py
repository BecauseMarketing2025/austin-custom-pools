from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
im=Image.open('/tmp/claude-tool-results/fff8ca6a-4dab-59f1-9985-080b094ecf92/mcp-claude-in-chrome-blob-1798412431026-qofs5h-6bad3ba0.jpg').convert('RGB').crop((0,0,1218,812))
im.resize((1800,1200),3).save('/tmp/st/dusk.jpg',quality=92)
W,H=im.size; a=np.asarray(im).astype('f4')/255; r,g,b=a[...,0],a[...,1],a[...,2]; L=a@np.array([.3,.59,.11],'f4')
S=3
def poly(*ps,blur=1):
    m=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(m)
    for p in ps: d.polygon([(x*S,y*S) for x,y in p],fill=255)
    return np.asarray(m.resize((W,H),1).filter(ImageFilter.GaussianBlur(blur))).astype('f4')/255
ss=lambda lo,hi,x:(lambda k:k*k*(3-2*k))(np.clip((x-lo)/(hi-lo),0,1))
pool=[(300,500),(380,487),(480,468),(520,460),(640,461),(700,466),(752,470),(746,500),(770,521),(830,535),(900,549),(960,572),(1010,597),(1040,622),(1054,642),(1045,664),(1010,684),(950,699),(870,709),(780,712),(690,710),(600,700),(520,682),(474,662),(455,625),(449,590),(400,560),(385,545),(365,525),(335,512)]
spa=[(782,478),(800,468),(850,462),(920,463),(1004,478),(980,484),(930,487),(850,487)]
falls=[(555,462),(570,425),(640,425),(680,385),(770,385),(810,420),(800,445),(760,470),(560,466)]
water=np.maximum(poly(pool,spa)*ss(-.05,.03,b-r), poly(falls,blur=3)*ss(.02,.12,b-r)*.8)
sk=[(0,0),(1218,0),(1218,368),(1180,362),(1130,345),(1050,352),(985,336),(900,333),(855,345),(800,365),(700,372),(640,350),(610,352),(560,372),(500,378),(470,372),(400,370),(330,372),(300,360),(230,370),(180,362),(140,368),(0,362)]
sky=poly(sk,blur=1.5)*ss(.36,.5,L)*ss(-.06,.0,b-r)
sky[300:,]*=ss(.40,.56,L[300:])
boxes=[(-20,-40,122,590),(230,40,480,300),(361,260,396,442),(480,120,630,260),(515,230,527,412),(650,150,805,300),(686,280,698,388),(800,275,1050,370),(856,330,874,408),(870,10,1150,300),(964,250,1000,460),(1000,240,1218,340),(1036,320,1056,455),(1125,100,1218,300),(1153,250,1167,434),(84,592,97,732)]
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m)
for q in boxes: d.rectangle(q,fill=255)
reg=np.asarray(m.filter(ImageFilter.GaussianBlur(3))).astype('f4')/255
e=Image.new('L',(W,H)); d=ImageDraw.Draw(e); d.ellipse((130,540,330,625),fill=190); d.ellipse((60,610,240,760),fill=130); reg=np.maximum(reg,np.asarray(e.filter(ImageFilter.GaussianBlur(14))).astype('f4')/255)
warm=reg*ss(.03,.30,r-b)*(1-water)
glow=np.asarray(Image.fromarray((np.maximum(water,0)*255).astype('u1')).filter(ImageFilter.GaussianBlur(26))).astype('f4')/255
glow2=np.asarray(Image.fromarray((warm*255).astype('u1')).filter(ImageFilter.GaussianBlur(18))).astype('f4')/255
A=np.dstack([water,sky,warm]); B=np.dstack([glow,glow2,ss(.03,.30,r-b)*0])
at=np.concatenate([A,B],1); o=Image.fromarray((np.clip(at,0,1)*255).astype('u1')).resize((1800,600),1)
o.save('/home/claude/acp/site/assets/lights.webp',quality=82,method=6); o.save('m.png')
