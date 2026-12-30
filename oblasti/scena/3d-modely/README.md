# 3D modely
Každý schválený prvek místnosti má vlastní složku: 3D model, náhled, rozměry, odkazy na výrobek a technické listy.

| Model | Stav |
|---|---|
| [Lavice k levé zdi](lavice/) | Schválená, je ve 3D stránce |
| [Stůl](stul/) | Schválený, je ve 3D stránce |
| [Židle](zidle/) | Schválená, ve 3D stránce jsou čtyři |
| [Stolek pod výčep](stolek/) | Schválený, je ve 3D stránce |
| [Výčep Lindr Pygmy](vycep/) | Schválený, ve 3D stránce stojí na stolku |
| [Sud 50 litrů](sud/) | Schválený, je ve 3D stránce |
| [Naražeč](narazec/) | Schválený, ve 3D stránce sedí na sudu, po vytažení sudu visí pod stolkem |
| [Nástěnné světlo Oslo 8271](svetlo-oslo-8271/) | Schválené, ve 3D stránce jich je šest |
| [Rozvodná krabice](krabice/) | Schválená, ve 3D stránce zatím není |
| [Vypínač](vypinac/) | Schválený, ve 3D stránce zatím není |
| [Zásuvka](zasuvka/) | Schválená, ve 3D stránce zatím není |
| [Větrací mřížka](mrizka/) | Schválená, ve 3D stránce je na čelní stěně |
| [Krbová kamna BLIST B10 EKO](kamna/) | Schválená, jsou ve 3D stránce |
| [Pilíř s trubkou](pilir/) | Schválený, je ve 3D stránce |

- Celá místnost je v `oblasti/scena/model/stranka-3d/mistnost-svetla.html`, po stažení ji otevři v prohlížeči.
- Nový prvek dostane vlastní složku stejně jako tyhle, až bude schválený.
- Fotky a obrázky z obchodů sem nepatří, stačí odkaz.
- Soubory `.glb` vyrobil `export/export.js` a `export/export.py` ze stejných dat, jaká používá stránka. Před spuštěním k nim zkopíruj `lavice.js`, `stul.js`, `zidle.js`, `stolek.js`, `vycep.js`, `sud.js` a `narazec.js` z `oblasti/scena/model/stranka-3d/web`, pak `npm install`, `npx esbuild export.js --bundle --outfile=out.js` a prázdnou stránku `i.html`, která načte `out.js`.
- Soubory `.glb` kamen a pilíře vyrobil jejich vlastní `zdroj/export.js`, potom je zmenšil `export/zmensi.py`.
