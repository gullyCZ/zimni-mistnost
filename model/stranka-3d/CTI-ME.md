# 3D stránka místnosti – rozpracované soubory (28. 12. 2026)
Hotová stránka je `mistnost-svetla.html`, stačí ji otevřít v prohlížeči.

## Sestavení (spouštět z téhle složky)
```
cd web && npm ci && cd ..
python3 web/build.py        # web/main.js + data.js + chlap.js -> mistnost-svetla.html
python3 web/zk3.py          # zkouška v prohlížeči (Playwright, opencv)
```
## Co je co
- `web/main.js` stránka: pole `lampy` (poloha, výška, baňka, žárovka), `clovek` (postava), `strop`
- `web/build.py` HTML, styly a složení do jednoho souboru
- `web/data.js` textury zdí, stropů, trámů a kovu; vyrábí ho `web/data.py` (jen když se změní textury)
- `web/chlap.js` postava; vyrábí ho `web/chlap.py` z `chlap.zip` rozbaleného do složky `chlap/`
- `chlap.zip` (původní postava z MakeHumanu, 184 cm naboso, 188 cm v botách a s vlasy) tu není, má ho uživatel. Potřeba je jen pro nové spuštění `chlap.py`.
- `oslo.py` model lampy Oslo 8271 pro Blender (`bpy`), `html.py` a `list.py` z něj skládají náhledy; `schema.py` schéma kabelů
- `oslo-8271-vykres.png` kótovaný výkres lampy
- `nahledy/` schválený náhled lampy, schéma kabelů, postava pod světlem

`data.py` a `oslo.py` berou textury z `model/textury-schvalene` a trámy z `model/textury/T1.npz` až `T4.npz`, které vyrobí `model/skripty/tramy.py`. Pro samotnou úpravu stránky potřeba nejsou.

Polohy lamp jsou odhad podle vzoru.
