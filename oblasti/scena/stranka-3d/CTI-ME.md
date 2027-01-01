# 3D stránka místnosti – rozpracované soubory (1. 1. 2027)
Hotová stránka je `index.html`, [na webu](https://gullycz.github.io/zimni-mistnost/oblasti/scena/stranka-3d/). Modely si načítá ze složky `oblasti/scena/3d-modely`, proto po stažení z disku nefunguje.

<a id="kd72673"></a>
## Sestavení (spouštět z téhle složky)
```
cd web && npm ci && cd ..
python3 web/build.py        # web/main.js + data.js + chlap.js -> index.html
python3 -m http.server 8000 -d ../../..   # místní server pro zkoušky, nechat běžet v druhém okně
python3 web/zk7.py          # zkoušky v prohlížeči (Playwright): zk7 až zk35
```
- `python3 web/build.py <soubor>` navíc zapíše stránku i s modely do jednoho souboru, který jde otevřít z disku. Je jen ke schválení, do repozitáře nepatří.
- Když se změnou nemá na stránce nic změnit, musí `index.html` po sestavení vyjít bajt po bajtu stejný.
- Chování se zkouší bez vykreslování, jen se přepočítají polohy: `__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}`.

<a id="k06d0f2"></a>
## Co je co
- `web/main.js` stránka: pole `lampy` (poloha, výška, baňka, žárovka), `clovek` (postava), `strop`
- `web/start.js` načte knihovnu Rapier a modely z GLB a pak stránku; `web/kolize.js` společné kolize: každý předmět je těleso složené ze skutečných dílů modelu, pohyb se zastaví o první překážku. Nový předmět se přidá v `web/main.js` mezi tělesa (`telo({...})`)
- Rapier (`@dimforge/rapier3d-compat`) je pod licencí Apache-2.0
- `web/build.py` HTML, styly a složení do jednoho souboru
- Číslo verze stránky je `VERZE` v `web/build.py` a ukazuje se vpravo pod obrazem. S každou změnou stránky se zvýší o jedna a změní se datum
- `web/data.js` textury zdí, stropů a trámů; vyrábí ho `web/data.py` (jen když se změní textury)
- `web/chlap.js` postava; vyrábí ho `web/chlap.py` z `chlap.zip` rozbaleného do složky `chlap/`
- `chlap.zip` (původní postava z MakeHumanu, 184 cm naboso, 188 cm v botách a s vlasy) tu není, má ho uživatel. Potřeba je jen pro nové spuštění `chlap.py`.
- Nábytek: `lavice.py`, `stul.py` a `zidle.py` vyrobí tvar a dřevo (společné funkce v `drevo_nabytek.py`), `pec.py`, `pec-stul.py` a `pec-zidle.py` v Blenderu (`bpy`) dopočítají stíny a `web/lavice-data.py`, `web/stul-data.py` a `web/zidle-data.py` z toho složí `web/lavice.js`, `web/stul.js` a `web/zidle.js`
- Stolek pod výčep: `stolek.py` tvar a dřevo, `pec-stolek.py` stíny, `pec-stolek-mistnost.py` stín na dlažbě, `web/stolek-data.py` z toho složí `web/stolek.js`
- `web/sud.js`, `web/narazec.js`, `web/vycep.js` a `web/mrizka.js` sud, naražeč, výčep a větrací mřížka, tvar je přímo v kódu
- `web/strop.js` strop ze čtyř polí prken mezi trámy
- `web/spojka.js` rychlospojka a dutá hadice na pivo a na vzduch, používá ji výčep i naražeč; vedení hadic je v `web/main.js` (`trasa`, `vedHadice`)
- Modely z GLB načítá `web/modely.js`, další se přidá do `CESTY`. Zatím jsou to světlo Rabalux 8271 Oslo a žárovka EGLO 12242, na místo je dává `web/main.js` (`NAZED`, `DOOBJIMKY`) a výšky si měří na nich (`OK`)
- Sklo z GLB kreslí `sklo` v `web/modely.js` ve dvou vrstvách, aby se místnost nemusela kreslit dvakrát
- Načítací obrazovka je v `web/build.py` (`#nacitani`), zmizí, až jsou v `web/main.js` načtené všechny obrázky (`nac`). Nový obrázek se proto musí načítat přes `nac`. Ukazují se na ní i chybové hlášky (`#chyba`)
- Kamna: `web/kamna.js`, `web/drevo.js`, `web/ohen.js`, `web/plameny.js`, `web/plamen-barva.js`, `web/polena-tvar.js` a `web/polena-poloha.js` jsou stejné soubory jako v `oblasti/scena/3d-modely/kamna/zdroj`, změnu udělej na obou místech
- Pilíř s trubkou: `web/pilir.js` a `web/pilir-zarez.js` (tvar vybrání pro trám T4) jsou stejné jako v `oblasti/scena/3d-modely/pilir/zdroj`, `web/pilir-data.js` vyrábí `web/pilir-data.py` (textury pilíře a zadní zdi)
- Zadní zeď: texturu `oblasti/scena/textury/textury-schvalene/zed-zadni.jpg` vyrobil `oblasti/scena/textury/skripty/zadni-zed.py`, zatím je bez dveří
- Kamera je v `web/main.js` (`hlidej`, `popojed`, `volno`): kolečko jede tam, kam se kamera dívá, a zastaví se 10 cm před vším, co je vidět
- Barva desek na stropě je v `deskyB`, každý druh má svou, bez barvy je přesně podle textury
- Uložení pohledu do obrázku PNG je v `web/main.js` (`foto`, `vyfot`): obrázek se skládá z dílů velkých jako plátno, kvalita je 2x, 4x nebo 8x. Nejvyšší bezpečnou nabídne stránka sama (`bezpecne`), co prohlížeč nezvládne, je zašedlé (`unese`)
- Uložení a načtení celého nastavení (soubor JSON) je v `web/main.js` (`KONF`, `slozKonf`, `nactiKonf`): každý řádek `KONF` je jedna hodnota. **Nový předmět nebo ovladač v panelu se musí přidat i tam**, starší soubory pak dostanou jeho výchozí hodnotu. Místo kamery se neukládá, jen záběr
- V panelu dostane objekt vlastní skupinu
- Zkoušky: `zk7` panel, hledání a celá obrazovka, `zk8` tažení židlí, `zk9` strop a trámy, `zk10` sud, `zk11` výška postavy, `zk12` zaškrtávátka skupin, `zk13` naražeč, `zk14` kolize postavy, `zk15` dvojklik na výchozí hodnotu, `zk16` stolek a výčep, `zk17` barva trámů a reset skupiny, `zk18` a `zk19` natáčení výčepu, `zk20` a `zk21` společné kolize, `zk22` kurzory a tažení předmětů, `zk23` odpojení naražeče od sudu, `zk24` větrací mřížka a srovnání pohledu, `zk25` tři světla na každé zdi, `zk26` sekce panelu, společná barva dřeva, kapátko a hlášky u baňky a EGLO, `zk27` kamera uvnitř místnosti a záběr, `zk28` kamna, pilíř a zadní zeď, `zk29` kolečko a kamera u předmětů, `zk30` uložení pohledu do obrázku (potřebuje `numpy` a `Pillow`), `zk31` uložení a načtení nastavení. `zk26` až `zk29` a `zk31` běží bez vykreslování a na konci udělají přes `web/obrazek.py` jeden kontrolní obrázek ve 4K, `zk30` ho uloží přímo novým tlačítkem. `zk3` je starší, z doby před sbalovacím panelem, `zk32` strop ve čtyřech polích a tloušťka zdí a dlažby, `zk33` uzavřený pilíř s vybráním pro trám a otvorem pro trubku, `zk34` kapsy pro trámy ve zdech, `zk35` hadice a rychlospojky.
- Samostatné modely s odkazy a technickými listy jsou ve složce `oblasti/scena/3d-modely`

`data.py` bere textury z `oblasti/scena/textury/textury-schvalene` a trámy z `oblasti/scena/textury/textury/T1.npz` až `T4.npz`, které vyrobí `oblasti/scena/textury/skripty/tramy.py`. Pro samotnou úpravu stránky potřeba nejsou.

Polohy lamp, sudu, stolku, výčepu a nábytku jsou odhad podle vzoru.
