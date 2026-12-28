# Předávka: zimní místnost
Stav k 28. 12. 2026. Navazuje na projektové instrukce verze 3, ty platí celé.

## 1. Kde se pokračuje
**První téma: výška nového stropu vzhledem ke světlům.** Výběr konkrétních světel možná taky, rozhodne se v novém chatu. Zatím nic nevytvářet, jen probrat.

Uživatel řekl, že prkna i palubky budou přišroubované přímo do starých desek nad trámy. Schválený model má ale strop níž, se zateplením. **Není rozhodnuto**, co platí.

| Výšky v cm | A: zateplený strop (teď v modelu) | B: přímo na staré desky |
|---|---|---|
| Spodek stropu nad dnešní podlahou | 228 | 238 staré dřevo, 239 palubky |
| Strop nad novou dlažbou | 224 | 234 až 235 |
| Z trámů je vidět | 6 | 16 až 17 |
| Místo na izolaci | asi 10 až 11 (po odečtení prken) | žádné |
| Spodek světla Oslo se žárovkou nad dlažbou | 196 | 206 až 207 |
| Upevnění prken | latě po bocích trámů nebo rošt | šrouby do starých desek, latě nejsou potřeba |

- Spodek trámů je v obou případech 218 cm nad novou dlažbou.
- Oslo = Rabalux 8736 bez baňky se žárovkou EGLO 12242, celkem asi 28 cm, průměr 24 cm. Výška je odvozená z prototypu, je to odhad. S původní baňkou má podle podkladů 21,5 cm.
- Varianta B odporuje projektovým instrukcím (strop zakryje horní 2/3 trámů). Když se zvolí, je potřeba instrukce upravit na verzi 4.
- Pravidla pro světla: rustikální, nesmí se o ně dát zavadit hlavou, hlavně v uličce u televize. Přisazená ke stropu až jako poslední možnost.
- Nerozhodnutý nápad uživatele: závěsná světla jen nad stolem, nad uličkou svítidla z boku na trámy.
- Nástěnné lampy ze vzoru by podle zkušebního návrhu u televize vyčnívaly asi 43 cm od zdi, se spodkem asi 170 cm nad dlažbou. To je v uličce málo.

## 2. Schváleno
- **Zdi:** plné cihly 29 x 6,5 cm, spára z malty asi 1 cm, nepravidelné a rozbité, tmavší odstín.
- **Podlaha:** surový beton 30 x 30 x 3,5 cm, spára 3 mm. 8 celých na šířku, 12 na délku, řezy vlevo 21, vpravo 21 až 17, na koncích 20 cm. Celkem 140 ks + 5 rezerva = 145.
- **Trámy:** styl varianta C (klidnější hrany), každý jiný, jemně zabroušené, mírně lesklý lak. Barva se doladí podle skutečnosti, v kódu je oddělená od tvaru.
- **Strop ze starého dřeva** v místnosti ve výšce 228 cm. O nákupu uživatel ještě váhá.

## 3. Čeká na rozhodnutí
1. Výška stropu a světla (bod 1).
2. Palubky Tatran: hotový je jen náhled 1 x 1 m v přírodním odstínu, vzhled zatím neschválil. Do místnosti nejsou vložené. Barva a lak jdou měnit zvlášť.
3. Sloučení pull requestů na GitHubu dělá uživatel: soupiska dlaždic (větev `soupiska-dlazdic`) a model místnosti (větev `model-mistnosti`). Než se sloučí, soubory jsou jen v těchto větvích.

## 4. Míry (cm, od dnešní holé podlahy)
- Šířka u čelní stěny 284, u zadní 280. Délka vlevo 403, vpravo 402. Roh neměřen, v modelu je mezi levou a čelní stěnou pravý úhel.
- Podlaha k prknům 240, ke spodku trámu 222. Trám 16 široký, 18 vysoký.
- Levé hrany trámů od levé zdi: T1 0, T2 41, T3 142, T4 243.
- Nová podlaha: dlažba 3,5 + písek 0,2 + lepenka 0,2, tedy asi 4.

## 5. Materiál na strop
Prkna vedou kolmo k trámům a jsou **doražená k bokům trámů**. Pole: 25, 85, 85 a 25 cm (poslední se dozadu zužuje na 21). Čistá plocha je 8,8 m2.
- **Staré dřevo:** perodrážka 20 mm, šířky 10, 12 a 15 cm (jen příklad z výkresu), délka 3,8 m, 1 590 Kč/m2 s DPH. Spotřeba asi 9,7 m2, doporučeno 11 m2 = 17 490 Kč. U prodejce ověřit, jestli je v m2 započítané i pero.
- **Palubky Tatran** 12,5 x 96 x 3000 mm, třída BC, krycí šířka 88 mm: 46 řad, nejméně 36 ks, doporučeno 5 balení (50 ks). Cenu neznáme.
- Latě započítané nejsou, potřeba by byly jen u varianty A.

## 6. Elektro a vybavení
- Vypínače, krabice a zásuvky jsou koupené renovované originály a nediskutuje se o nich. **Nic nevymýšlet, použít skutečné fotky z repozitáře:** `etapa5A/original-SEZ-ACIDUR-6455.webp`, `etapa5B/originaly/04-vypinac.png`, `etapa5B/originaly/10-zasuvka.png`. Světla jsou ve `stropni-svitidla/originaly` a `etapa4/originaly`.
- Pozice určuje uživatel. Prvky nesmí být zdeformované.
- Přívod: krabice je venku za levou stěnou, tři kabely přicházejí po levé stěně zezadu. Podle vzoru jde horní přes krabice k mřížce, prostřední na pravou stěnu, spodní ke klimatizaci.
- Horní krabice z prototypu (střed 15 cm pod prkny) by na levé stěně zasahovaly do trámu T1. Jeho spodek je ve 222 cm, krabice musí být níž.
- Zůstává: stůl, lavice, židle, stolek vzadu, výčep, deka a polštáře. Nábytek se dokreslí podle vzoru. Ve vzoru je i televize, klimatizace a mřížka.
- Dveře v místnosti zatím nejsou, uživatel o nich mluví v zadní stěně. Okno v zadní stěně je nejisté.

## 7. Vzor a co se nepovedlo
- Vzor vzhledu je `reference-originalni-vizualizace.webp` v repozitáři, ten s kabeláží. Je orientační.
- První 3D návrh celé místnosti uživatel zamítl: vznikl bez pokynu, měl vymyšlené vypínače a krabice a nábytek neodpovídal vzoru. Nevracet se k němu.
- Textury trámů ve složce `textury` jsou z vizualizace, ne z fotky skutečných trámů. Nepoužívat, platí `model/textury-schvalene`.

## 8. Jak pracovat
- Nic nezačínat bez výslovného „můžeš“. Připomínka není pokyn. Vždy jeden krok a počkat.
- Nový prvek nejdřív samostatně (osvědčil se náhled 1 x 1 m), do místnosti až po schválení.
- Varianty uložit k porovnání, po schválení jedné ostatní smazat.
- Světlo do modelu až úplně na konec, vázané na rozsvícené a zhasnuté žárovky.
- Výsledný prototyp má mít vypínatelné vrstvy i jednotlivé prvky a ukládání poloh do JSON.
- Odpovídat stručně.

## 9. Model
Je v repozitáři ve složce `model`. Aktuální místnost: `model/schvalene-obrazky/mistnost-aktualni-stav.png`.
```
pip install numpy scipy opencv-python-headless      # textury (ověřeno: numpy 2.5.3, scipy 1.18.1, opencv 5.0.0)
pip install bpy==5.3.1                              # vykreslení, Python 3.13
cd model/skripty
python zdi.py; python podlaha.py; python tramy.py; python stropy.py     # asi 1,5 minuty, uloží do model/textury
python mistnost.py strop=drevo vyska=228 out=mistnost.png               # strop=drevo nebo palubky, vyska = spodek stropu v cm
```
- Výsledek vychází stejný jako schválený obrázek, ověřeno na pixel.
- Barva trámů: `tm` a `sv` v `tramy.py`. Nerovnost hran: `NEROVNOST` a `ZOUBKY`.
- Barva a lak palubek: `BARVA` a `LAK` v `palubky_lib.py`. Lak se projeví až se světlem.
- Kamera je v `mistnost.py`: x 140, y -150, výška 136 cm.
