# 3D modely
Každý schválený prvek místnosti má vlastní složku: 3D model, náhled, rozměry, odkazy na výrobek a technické listy.

<a id="tbl-962dad"></a>
| Model | Stav |
|---|---|
| [Lavice k levé zdi](lavice/) | Schválená, je ve 3D stránce |
| [Stůl](stul/) | Schválený, je ve 3D stránce |
| [Židle](zidle/) | Schválená, ve 3D stránce jsou čtyři |
| [Stolek pod výčep](stolek/) | Schválený, je ve 3D stránce |
| [Výčep Lindr Pygmy](vycep/) | Schválený, ve 3D stránce stojí na stolku |
| [Sud 50 litrů](sud/) | Schválený, je ve 3D stránce |
| [Naražeč](narazec/) | Schválený, ve 3D stránce sedí na sudu, po vytažení sudu visí pod stolkem |
| [Rabalux 8271 Oslo](svetla/rabalux-8271-oslo/) | Schválené, je ve 3D stránce |
| [Žárovka EGLO 12242](svetla/zarovka-eglo-12242/) | Schválená, je ve 3D stránce |
| [Vypínač](vypinac/) | Schválený, ve 3D stránce zatím není |
| [Zásuvka](zasuvka/) | Schválená, ve 3D stránce zatím není |
| [Větrací mřížka](mrizka/) | Schválená, ve 3D stránce je na čelní stěně |
| [Krbová kamna BLIST B10 EKO](kamna/) | Schválená, jsou ve 3D stránce |
| [Pilíř s trubkou](pilir/) | Schválený, je ve 3D stránce |
| [Klika Cobra Hamburg BB90](dvere/klika-cobra-hamburg-bb90/) | Schválená, ve 3D stránce zatím není |

- Celá místnost je v `oblasti/scena/stranka-3d/index.html` a otevírá se [na webu](https://gullycz.github.io/zimni-mistnost/oblasti/scena/stranka-3d/).
- Soubory `.glb` vyrobil `export/export.js` a `export/export.py` ze stejných dat, jaká používá stránka. Před spuštěním k nim zkopíruj `lavice.js`, `stul.js`, `zidle.js`, `stolek.js`, `vycep.js`, `sud.js` a `narazec.js` z `oblasti/scena/stranka-3d/web`, pak `npm install`, `npx esbuild export.js --bundle --outfile=out.js` a prázdnou stránku `i.html`, která načte `out.js`.
- Soubory `.glb` kamen a pilíře vyrobil jejich vlastní `zdroj/export.js`, potom je zmenšil `export/zmensi.py`.
