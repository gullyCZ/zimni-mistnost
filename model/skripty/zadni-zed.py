"""Zadní zeď (280 cm, zatím bez dveří a okna): stejný postup jako schválené zdi v zdi.py, jen jiné cihly.
Řady mají stejnou výšku jako na levé a pravé zdi, aby v rozích navazovaly. Uloží textury/zed-zadni.png, pohled z místnosti."""
import os,cv2,numpy as np
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'zdi.py');src=open(Q).read()
def zam(s,a,b):
    assert s.count(a)==1,a;return s.replace(a,b)
# 1. výšky řad ze schválených zdí
i=src.index("print('radek'");G={'__file__':Q};exec(compile(zam(src[:i],"rh=(6.5+rng.normal(0,.22))*C;","rh=(6.5+rng.normal(0,.22))*C;RADY.append((y,rh));").replace("y=-2.0*C;r=0;","RADY=[];y=-2.0*C;r=0;"),Q,'exec'),G)
RADY=G['RADY'];EH=G['eh']
# 2. nová zeď se stejnými řadami; zvlnění řad na krajích převezme od sousedních zdí (levý kraj pohledu = pravá zeď, pravý kraj = levá zeď)
s=zam(src,"default_rng(41)","default_rng(2026)");s=zam(s,"DEL=[403,284,402]","DEL=[280]");s=zam(s,"('leva','celni','prava')","('zadni',)")
s=zam(s,"alb=np.zeros((TH,TW,3),'f4')","""_a=EH[:,-M-1][:,None];_b=EH[:,M][:,None];_x=np.arange(TW,dtype='f4')[None];_k=lambda d:np.exp(-(np.maximum(d,0)/(14*C))**2)
eh=eh*(1-_k(_x-M))*(1-_k(TW-M-1-_x))+_a*_k(_x-M)+_b*_k(TW-M-1-_x)
alb=np.zeros((TH,TW,3),'f4')""")
s=zam(s,"rh=(6.5+rng.normal(0,.22))*C;","y,rh=RADY[r];");s=zam(s,"while y<TH:","while r<len(RADY):")
exec(compile(s,Q,'exec'),{'__file__':Q,'RADY':RADY,'EH':EH})
