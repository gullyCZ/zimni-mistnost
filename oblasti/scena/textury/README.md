# Textury
Textury jsou povrchy zdí, podlahy, trámů a stropu ve scéně. Rozměry se berou z [měr místnosti](/oblasti/mistnost/dokumentace/mistnost.md#kbdc34f).

<a id="k58d329"></a>
## Vzhled
- **Zdi:** plné cihly 29 x 6,5 cm, spára asi 1 cm, nepravidelné a rozbité, tmavší odstín.
- **Podlaha:** surový beton, spára 3 mm.
- **Trámy:** každý je jiný a má klidnější hrany.
- **Strop:** palubky nebo staré dřevo, ve scéně se mezi nimi přepíná.
- **Vzor:** orientačně `oblasti/scena/originalni-vizualizace.webp`, u trámů fotka `oblasti/mistnost/fotky/reference-skutecny-strop.webp`.

<a id="kf71681"></a>
## Výroba
Skripty se spouštějí ze složky `skripty`:
```
pip install numpy==2.5.3 scipy==1.18.1 opencv-python-headless==5.0.0.93
python zdi.py; python zadni-zed.py; python podlaha.py; python tramy.py; python stropy.py
```
- Barvu trámů určuje `tm` a `sv` v `tramy.py`, nerovnost hran `NEROVNOST` a `ZOUBKY`.
- Barvu a lak palubek určuje `BARVA` a `LAK` v `palubky_lib.py`.

Místnost s texturami vykreslí Blender (Python 3.13), `strop` je `drevo` nebo `palubky`:
```
pip install bpy==5.3.1
python mistnost.py strop=drevo vyska=230 out=mistnost.png
```

<a id="k859dea"></a>
## Složky
- `textury-schvalene`: schválené textury
- `schvalene-obrazky`: místnost s oběma schválenými stropy
- `nahledy`: vzorky 1 x 1 m
- `zdroje`: podklady, ze kterých textury vznikly (fotky a výkres prken a palubek jsou od prodejců)
- `skripty`: výroba textur a vykreslení
- `textury`: sem skripty ukládají výsledky, do Gitu nepatří
