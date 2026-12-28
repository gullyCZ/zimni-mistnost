from playwright.sync_api import sync_playwright
P=30.3;x0=20.95;y0=19.85;W=284;L=403;WZ=280
# svg v cm, čelní stěna nahoře
xs=[0]+[x0+i*P for i in range(8)];xe=[x0-.3]+[x0+i*P+30 for i in range(8)]
ys=[0]+[y0+i*P for i in range(12)]+[y0+12*P];ye=[y0-.3]+[y0+i*P+30 for i in range(12)]+[L]
xr=lambda y:W-(W-WZ)*y/402
cnt=dict(A=0,B=0,C=0,D=0,E=0,F=0);g=''
for r in range(14):
    for c in range(10):
        edge=(c in(0,9),r in(0,13));k='F' if all(edge) else ('D' if c==0 else 'E') if edge[0] else ('B' if r==0 else 'C') if edge[1] else 'A';cnt[k]+=1
        a,b=ys[r],ye[r]
        if c<9:pts=[(xs[c],a),(xe[c],a),(xe[c],b),(xs[c],b)]
        else:
            q=x0+8*P;pts=[(q,a),(xr(a),a),(xr(b),b),(q,b)]
        cx=sum(p[0] for p in pts)/4;cy=(a+b)/2
        g+=f'<polygon points="{" ".join(f"{p[0]:.1f},{p[1]:.1f}" for p in pts)}" fill="{"#fff" if k=="A" else "#ddd"}" stroke="#000" stroke-width="{.7 if k=="A" else 1}"/>'
        if k!='A':g+=f'<text x="{cx:.1f}" y="{cy+4.2:.1f}" font-size="12" font-weight="700" text-anchor="middle">{k}</text>'
g+=f'<text x="142" y="{y0+6*P+8:.0f}" font-size="0" text-anchor="middle"></text>'
print(cnt,sum(cnt.values()));assert sum(cnt.values())==140 and cnt['A']==96
g+=f'<rect x="100" y="180" width="84" height="38" fill="#fff" stroke="#000" stroke-width="1"/><text x="142" y="205" font-size="17" font-weight="700" text-anchor="middle">A = celé</text>'
svg=f'''<svg viewBox="-34 -34 352 474" xmlns="http://www.w3.org/2000/svg" font-family="Liberation Sans,Arial">{g}
<polygon points="0,0 284,0 280,402 0,403" fill="none" stroke="#000" stroke-width="4"/>
<text x="142" y="-14" font-size="15" font-weight="700" text-anchor="middle">ČELNÍ STĚNA</text><text x="142" y="428" font-size="15" font-weight="700" text-anchor="middle">ZADNÍ STĚNA (dveře)</text>
<text transform="translate(-14,201) rotate(-90)" font-size="15" font-weight="700" text-anchor="middle">LEVÁ STĚNA</text><text transform="translate(298,201) rotate(90)" font-size="15" font-weight="700" text-anchor="middle">PRAVÁ STĚNA</text></svg>'''
rows=[('A','Celé dlaždice','30 × 30',96),('B','Řada u čelní stěny','30 × 20',8),('C','Řada u zadní stěny','30 × 20',8),('D','Levá stěna','21 × 30',12),('E','Pravá stěna','21 až 17 × 30',12),('F','Rohy','21 × 20, vpravo vzadu 17 × 20',4)]
assert all(cnt[a]==d for a,_,_,d in rows)
t=''.join(f'<tr><td class=c><b>{a}</b></td><td>{b}</td><td>{c}</td><td class=n>{d}</td></tr>' for a,b,c,d in rows)
h=f'''<meta charset=utf-8><style>@page{{size:A4;margin:15mm 16mm}}body{{font:11.5pt/1.35 "Liberation Sans",Arial;color:#000;margin:0}}h1{{font-size:21pt;margin:0 0 1mm}}p{{margin:0 0 4mm}}
table{{border-collapse:collapse;width:100%}}td,th{{border:1px solid #000;padding:1.7mm 2.5mm;text-align:left}}th{{background:#e6e6e6}}.n{{text-align:right;width:16mm;font-weight:700}}.c{{text-align:center;width:9mm}}.s td{{font-weight:700}}.big td{{font-size:16pt;font-weight:700;border-width:2.5px}}
.d{{display:flex;gap:9mm;margin-top:6mm}}svg{{height:122mm;flex:none}}h2{{font-size:13pt;margin:0 0 2mm}}li{{margin-bottom:2.2mm}}ul{{padding-left:5mm;margin:0}}</style>
<h1>Soupiska dlaždic: zimní místnost</h1><p>Betonová dlaždice 30 × 30 × 3,5 cm, spára 3 mm. Rozměry v cm. Stav k 28. 12. 2026.</p>
<table><tr><th class=c></th><th>Kam patří</th><th>Rozměr kusu</th><th class=n>Kusů</th></tr>{t}
<tr class=s><td colspan=3>Potřeba na podlahu (96 celých + 44 na řezání)</td><td class=n>140</td></tr><tr class=s><td colspan=3>Rezerva</td><td class=n>5</td></tr>
<tr class=big><td colspan=3>KOUPIT CELKEM</td><td class=n>145</td></tr></table>
<div class=d>{svg}<div><h2>K řezání</h2><ul><li>Každý řezaný kus se počítá jako celá dlaždice. Zbytky jsou moc úzké na další použití.</li><li>Kusy <b>E</b> řež podle skutečné zdi. Místnost je vzadu o 4 cm užší, řez se proto dozadu zužuje.</li><li>Rozměry řezů jsou zaokrouhlené na celé cm. Před řezáním každý kus přeměř na místě.</li></ul></div></div>'''
open('s.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);q=b.new_page();q.set_content(h);q.pdf(path='soupiska-dlazdic.pdf',format='A4',prefer_css_page_size=True);b.close()
