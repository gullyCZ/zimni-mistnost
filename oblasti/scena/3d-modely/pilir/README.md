# Cihlový pilíř s trubkou
![Pilíř s trubkou a kamny](nahled.png)

- **Stav:** Schválený, je ve 3D stránce. Pilíř se teprve bude stavět.
- **Pilíř (cm):** 50 podél pravé zdi od zadní zdi (změřeno na dnešním pilíři), 37 od pravé zdi do místnosti (dopočet: stěna lícuje s levou hranou trámu T4, 243 od levé zdi). Líc s trámem má přednost před naměřenými 41.
- **Cihly:** Stejný vzhled, rozměr i odstín jako schválené zdi, vazba jde přes roh.
- **Trám T4:** Leží nahoře ve vybrání pilíře. Spodek je 218 nad novou dlažbou, v modelu je jen kus.
- **Průduch komína (cm):** 15 x 15, mezi trámem a pravou zdí, na obě strany zbývají 3. Rozměr i místo jsou odhad, zpřesní se po změření.
- **Trubka (cm):** Průměr 12, vede z kamen nahoru a zboku do pilíře. Vstup je asi 22 pod spodkem trámu (změřeno).
- **Odhad (cm):** Střed trubky 25 od zadní zdi a 196 nad dlažbou, tvar trubky podle fotky, kamna 10 od pilíře a 13 od zadní zdi. Od trubky ke spodku trámu vychází 16.
- **Barva trubky:** Antracit jako kamna, jde změnit na černou, holý plech nebo vlastní.
- **Kamna:** V náhledu stojí [BLIST B10 EKO](../kamna/) z vedlejší složky.

<a id="kcc70ee"></a>
## Posoudí kominík
- Dřevěný trám T4 zazděný do pilíře s komínem
- Vzdálenost trubky od trámu a stropu
- Vzdálenost průduchu od trámu

<a id="kbbef2d"></a>
## Odkazy na výrobek
- Pilíř je vlastní návrh, nekupuje se. Trubka zatím není vybraná.

<a id="k203b85"></a>
## Technické listy a návody
- [Návod ke kamnům BLIST](../kamna/navod-blist.pdf)

<a id="kaaa089"></a>
## Soubory
- `pilir.glb` 3D model pro Blender a jiné programy, v metrech, bez kamen (ta mají vlastní). Počátek je v levém zadním rohu místnosti u podlahy.
- `nahled.html` otáčecí náhled, po stažení ho otevři v prohlížeči
- `nahled.png` obrázek
- `zdroj/` z čeho je model vyrobený

<a id="k4f5085"></a>
## Sestavení náhledu
Složky `kamna` a `pilir` musí být vedle sebe. V `kamna/zdroj` spusť `npm install three@0.188.0 esbuild@0.28.2`, potom ve složce `pilir/zdroj` nejdřív `python3 data.py` a nakonec `NODE_PATH=../../kamna/zdroj/node_modules python3 build.py`.
