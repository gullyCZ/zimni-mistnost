import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
a=Image.open('o_3d.png').convert('RGB');b=Image.open('o_bok.png').convert('RGB');N=1000;s=N/.62
W=Image.new('RGB',(2020,1000),'white');W.paste(a,(0,0));W.paste(b,(1020,0));d=ImageDraw.Draw(W)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22);K=(20,20,20)
X=lambda x:1020+N/2+(x-.17)*s
Y=lambda z:N/2-(z-2.08)*s
def sip(p,q):
    d.line([p,q],fill=K,width=2);v=np.subtract(q,p).astype(float);v/=np.linalg.norm(v);n=np.array([-v[1],v[0]])
    for e,g in((p,1),(q,-1)):e=np.array(e,float);d.polygon([tuple(e),tuple(e+g*v*11+n*4),tuple(e+g*v*11-n*4)],fill=K)
def t(x,y,txt,an='lm'):
    q=d.textbbox((x,y),txt,font=f,anchor=an);d.rectangle((q[0]-4,q[1]-3,q[2]+4,q[3]+3),fill=(236,236,236));d.text((x,y),txt,font=f,fill=K,anchor=an)
top,bot=2.19,1.925
xg=.335
for z,x0 in((top,.09),(bot,.17)):d.line([(X(x0),Y(z)),(X(xg+.01),Y(z))],fill=(120,120,120),width=1)
d.line([(X(.165),Y(2.22)),(X(xg+.01),Y(2.22))],fill=(120,120,120),width=1)
sip((X(xg),Y(top)),(X(xg),Y(bot)));t(X(xg)+12,(Y(top)+Y(bot))/2,'26,5 cm')
t(X(xg)+12,Y(2.205),'mezera 3 cm')
yk=1.895;d.line([(X(.28),Y(1.99)),(X(.28),Y(yk-.005))],fill=(120,120,120),width=1);sip((X(0),Y(yk)),(X(.28),Y(yk)));t(X(.14),Y(yk)+22,'od zdi 28 cm, klobouk Ø 24 cm','mm')
for i in range(int(X(0)),2016,18):d.line([(i,Y(1.84)),(i+10,Y(1.84))],fill=(170,30,20),width=2)
t(X(.012),Y(1.84)+22,'180 cm nad dlažbou: nejvyšší člověk, zbývá asi 8 cm')
t(X(xg)+4,Y(bot)+24,'188 cm nad dlažbou','mm')
t(X(.085),Y(2.29),'trám T1','mm');t(X(.36),Y(2.285),'strop 230 cm','mm')
W.save('nahled-lampa-oslo.png')
