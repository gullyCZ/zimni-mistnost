o=[];a=o.append
def L(p,w=2,d=''):a(f'<polyline points="{" ".join(f"{x},{y}" for x,y in p)}" fill="none" stroke="#000" stroke-width="{w}" {"stroke-dasharray=%r"%d if d else ""}/>')
def T(x,y,t,s=26,an='start',b=0):a(f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="{an}" font-weight="{700 if b else 400}">{t}</text>')
def N(x,y,n):a(f'<circle cx="{x}" cy="{y}" r="19" fill="#fff" stroke="#000" stroke-width="2.5"/>');T(x,y+9,n,25,'middle',1)
T(60,62,'Levá zeď: kabely ke světlům',36,b=1);T(60,98,'Schéma, není v měřítku. Pohled z místnosti na levou zeď.',23)
X0,X1=230,1290
a(f'<rect x="{X0}" y="150" width="{X1-X0}" height="80" fill="#ddd" stroke="#000" stroke-width="2.5"/>');T((X0+X1)/2,200,'trám T1',27,'middle')
L([(X0,150),(X0,850)],3);L([(X1,150),(X1,850)],3);L([(X0,850),(X1,850)],3);T((X0+X1)/2,885,'nová dlažba',23,'middle')
T(X0-12,175,'vzadu',23,'end');T(X1+12,175,'vepředu',23)
Y=[430,512,558]
for y,w in zip(Y,(6,3,3)):L([(150,y),(X1+60,y)],w)
for y in Y:a(f'<path d="M{X1+60},{y-8} l20,8 l-20,8z"/>')
T(138,455,'přívod',24,'end');T(138,484,'zvenčí',24,'end')
for lx in(600,1090):
    bx=lx-190
    L([(bx,Y[0]-40),(bx,308),(lx-50,308)],6)
    a(f'<rect x="{bx-40}" y="{Y[0]-40}" width="80" height="80" rx="10" fill="#fff" stroke="#000" stroke-width="4"/><circle cx="{bx}" cy="{Y[0]}" r="7"/>')
    a(f'<circle cx="{lx}" cy="308" r="50" fill="#fff" stroke="#000" stroke-width="3"/>')
    a(f'<path d="M{lx-26},330 h52 v72 h-52z M{lx-120},455 L{lx-55},410 L{lx-26},402 H{lx+26} L{lx+55},410 L{lx+120},455z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/>')
    a(f'<path d="M{lx-68},455 a68,62 0 0 0 136,0z" fill="#fff" stroke="#000" stroke-width="2.5"/>')
T(410,620,'krabice',24,'middle');L([(410,597),(410,474)],1.5,'4 5')
T(600,620,'lampa',24,'middle');L([(600,597),(600,521)],1.5,'4 5')
T(900,620,'krabice',24,'middle');L([(900,597),(900,474)],1.5,'4 5')
T(1090,620,'lampa',24,'middle');L([(1090,597),(1090,521)],1.5,'4 5')
for i,y in enumerate(Y):
    n=(260,290,330)[i] if 0 else 285;
N(285,Y[0],1);N(285,Y[1],2);N(285,Y[2]+0,3)
y=700
for n,t in((1,'kabel ke světlům: přes krabice, z nich nahoru do lampy, dál k mřížce'),(2,'průběžný kabel na pravou zeď'),(3,'průběžný kabel ke klimatizaci')):
    N(290,y,n);T(325,y+8,t,23);y+=48
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1485 1050" width="1485" height="1050" font-family="DejaVu Sans, sans-serif"><rect width="1485" height="1050" fill="#fff"/>{"".join(o)}'
svg+='<text x="60" y="945" font-size="22">Krabice je vedle lampy, protože klobouk je jen 4 cm od zdi a krabice by se za něj nejspíš nevešla.</text><text x="60" y="977" font-size="22">Kabely 2 a 3 vedou pod krabicemi, jinak by do nich narazily.</text><text x="60" y="1009" font-size="22">Počet lamp, vzdálenosti a výšky zatím nejsou určené.</text></svg>'
open('schema.html','w').write('<style>@page{size:A4 landscape;margin:0}body{margin:0}svg{width:297mm;height:209mm;display:block}</style>'+svg)
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1485,'height':1050});g.set_content('<style>body{margin:0}</style>'+svg);g.screenshot(path='schema-kabely-leva-zed.png')
