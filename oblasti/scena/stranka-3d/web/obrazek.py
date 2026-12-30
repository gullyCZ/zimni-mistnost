"""Kontrolní obrázek ke zkoušce: místnost bez panelu ve 4K (3840 x 2160). Volá se na konci zkoušky, když už je kreslení zase zapnuté."""
import base64
def obrazek(g,soubor):
    g.set_viewport_size({'width':1920,'height':1080});g.evaluate("document.querySelector('.s').classList.add('plna')");g.wait_for_timeout(300)
    d=g.evaluate("()=>{const t=__t,p=document.querySelector('#p');t.R.setPixelRatio(2);t.R.setSize(1920,1080,false);t.K.aspect=16/9;t.K.zoom=Math.max(1,16/9/1.6);t.K.updateProjectionMatrix();t.R.render(t.S,t.K);return p.toDataURL('image/jpeg',.95)}")
    open(soubor,'wb').write(base64.b64decode(d.split(',')[1]))
