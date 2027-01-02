# Metodika vytvoření 3D modelu
Vytvoření [modelu](/oblasti/scena/dokumentace/definice.md#k5ab579) zahrnuje:

**Část A: Plán**
1. **Podklady**
   - a) Shromáždit fotky, naměřené rozměry a technické listy.
2. **ID a složka**
   - a) Určit ID podle oddílu [ID modelu](#kdbc0e2).
   - b) Založit složku podle oddílu [Složka modelu](#k5b3296).
3. **Projití nanečisto**
   - a) Projít slovně kroky 5 až 8 a u každého říct, kde se práce může zaseknout.
4. **Schválení plánu**

**Část B: Realizace**

5. **Geometrie** podle oddílu [Výroba](#k549af8)
   - a) Vytvořit tvar a díly podle podkladů.
   - b) Co v podkladech chybí, odhadnout.
   - c) Všechno odhadnuté označit jako odhad.
6. **Materiály** podle oddílu [Možnosti GLB](#k869dd1)
   - a) Vytvořit povrch podle fotky.
7. **Uložení do GLB**
   - a) Uložit sítě a textury.
   - b) Doplnit metadata podle oddílu [Metadata](#kc88b1c).
   - c) Zkontrolovat soubor podle oddílu [Validátor](#k6a1cdf).
8. **Kontrola a předání**
   - a) Vyrobit z GLB náhled a obrázek. I v náhledu platí pravidlo [kolizí](/oblasti/aplikace/dokumentace/pravidla.md#k44a448), a to pro kameru, všechny díly i pomůcky náhledu.
   - b) Vyzkoušet kolize: poslat každý pohyblivý díl schválně do ostatních a ověřit, že se zastaví na dotyku.
   - c) Sepsat README podle oddílu [README modelu](#kc2d5dd).
   - d) Předložit model podle oddílu [Schválení](#k10ba05).
   - e) Po schválení zapsat na GitHub.

<a id="kab3817"></a>
## Zdroj informací o GLB
- Všechno o GLB se čerpá ze [specifikace glTF 2.0](https://gullycz.github.io/zimni-mistnost/oblasti/scena/dokumentace/glTF-2.0.html).
- Všechno o rozšíření se čerpá z jeho dokumentu, na který vede odkaz v [tabulce](#tbl-4564a4).
- Jak stavět model úsporně, se čerpá z [návodu Khronosu](/oblasti/scena/dokumentace/RealtimeAssetCreationGuidelines.md).
- Claude čte specifikaci, dokumenty rozšíření i návod přímo z repozitáře přes `gh api`, ne z webu. Specifikace je v souboru `oblasti/scena/dokumentace/glTF-2.0.html`.
- Co v nich není, si Claude nedomýšlí a [hledá to jinde](#k96ac9f).

<a id="k96ac9f"></a>
## Co metodika neřeší
Když metodika na něco nemá postup:
1. Claude ho hledá v relevantních zdrojích. Relevantní zdroj je ten, kdo za danou věc odpovídá: autor standardu, výrobce nástroje nebo věci a podklady z místnosti.
2. Když ho nenajde, zeptá se uživatele.
3. Teprve potom navrhne vlastní řešení, které dodržuje tuhle metodiku.

Vždy se vybírá řešení, které je nejblíž skutečnosti, a zdůvodnění se zapíše do [README modelu](#kc2d5dd). Postup, který uživatel schválí, se doplní do metodiky, aby platil i pro další modely.

<a id="kdbc0e2"></a>
## ID modelu
Každý model má jedinečné ID shodné s názvem jeho složky.

<a id="k5b3296"></a>
## Složka modelu
```
<id>/
├── README.md
├── <id>.glb       model
├── nahled.html    náhled k otáčení
├── nahled.png     obrázek
└── zdroj/         z čeho se GLB vyrábí
```

<a id="k549af8"></a>
## Výroba
- GLB je jediný zdroj modelu, náhled i scéna ho načítají.
- Model používá jen [možnosti GLB](#k869dd1) z tabulky.
- Model má jen tolik geometrie, kolik je potřeba, aby vypadal skutečně. Drobné detaily se dělají reliéfem v textuře.
- Rozměry odpovídají podkladům v místnosti, chybějící se odhadnou a zapíšou do [metadat](#kc88b1c).

<a id="k869dd1"></a>
## Možnosti GLB

<a id="tbl-4564a4"></a>
**Čím se co v modelu dělá**

| Potřeba | Možnost GLB |
|---|---|
| Rozměry | metry |
| Orientace | nahoru +Y, předek k +Z |
| Celý model | jedna scéna s jedním kořenovým uzlem |
| Díl | vlastní uzel s českým názvem, počátek pohyblivého dílu je v ose pohybu |
| Umístění dílu | `translation`, `rotation`, `scale` |
| Opakovaný díl | jedna síť ve více uzlech |
| Pohyb dílu | animace uzlu z jedné krajní polohy do druhé |
| Změna tvaru | morph targets |
| Ohýbání těla | skin |
| Díl na začátku skrytý | [`KHR_node_visibility`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_node_visibility/README.md) |
| Povrch | `pbrMetallicRoughness` |
| Kresba | `baseColorTexture` |
| Reliéf | `normalTexture` |
| Stíny v koutech | `occlusionTexture` |
| Svítící povrch | `emissiveFactor`, `emissiveTexture`, [`KHR_materials_emissive_strength`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_emissive_strength/README.md) |
| Opakování a posun textury | sampler, [`KHR_texture_transform`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_texture_transform/README.md) |
| Otvory v textuře | `alphaMode` `MASK` |
| Oboustranný povrch | `doubleSided` |
| Sklo | [`KHR_materials_transmission`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_transmission/README.md), [`KHR_materials_ior`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_ior/README.md) |
| Lak | [`KHR_materials_clearcoat`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_clearcoat/README.md) |
| Kartáčovaný kov | [`KHR_materials_anisotropy`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_anisotropy/README.md) |
| Látka | [`KHR_materials_sheen`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_materials_sheen/README.md) |
| Zdroj světla | [`KHR_lights_punctual`](/oblasti/scena/dokumentace/glTF-rozsireni/KHR_lights_punctual/README.md) |
| Obrázky textur | PNG nebo JPEG uložené v GLB |
| Metadata | `extras` |

<a id="kc88b1c"></a>
## Metadata
Metadata jsou objekt `model` v `extras` kořenového uzlu:
```json
{ "model": { "id": "<id>", "odhady_cm": { "<rozměr>": <hodnota> } } }
```

<a id="k6a1cdf"></a>
## Validátor
Soubor GLB se kontroluje [validátorem od Khronosu](https://github.com/KhronosGroup/glTF-Validator), balíček `gltf-validator`.

<a id="kc2d5dd"></a>
## README modelu
- **Obrázek:** náhled modelu hned pod nadpisem
- **Místnost:** odkaz na objekt v místnosti
- **Rozměry:** odkaz na podklady v místnosti
- **Rozhodnutí:** zdůvodnění zvolených řešení
- **Soubory:** odkazy na model, náhled a zdroj

<a id="k10ba05"></a>
## Schválení
- Uživateli se předloží náhled samotného modelu mimo scénu.
- Soubor s náhledem poslaný do chatu se jmenuje `<id>-nahled.html`.
- Každý předložený náhled i obrázek má vlastní rámeček a v něm své číslo a šipky, odkud na model svítí denní a okolní světlo.
- Náhled má vždy tlačítka všech společných pohledů a nástrojů, výchozí pohled je Zepředu.
- Každý společný pohled ukáže všechny díly, ať jsou kdekoli.
- Každý náhled má [čtvercovou síť](/oblasti/scena/dokumentace/definice.md#k2995ec), kterou jde zobrazit. Objekty jdou posouvat jen v jejím prostoru, i když není zobrazená.
- Každý náhled má tlačítko Výchozí stav, které vrátí celý náhled do stavu po otevření.
- Nástrojem Posun se tažením hýbe dílem a vším, co je s ním spojené, v rovině obrazu. Bez něj se tažením nehýbe ničím.
- Sundaný díl přeskočí těsně k celku a nasadí se po stejné dráze, po které se z něj uvolnil.
- Při sundávání a nasazování kamera ustoupí ve směru pohledu tak, aby byly vidět sundané díly i místo, kam patří. Po složení se vrátí, pokud s ní uživatel mezitím nepohnul.
- Když úkon nejde provést, všechno zůstane, jak bylo, a náhled napíše proč.
- Uživatel posoudí vzhled i to, jestli mu náhled běží plynule.
- Model je hotový, až ho uživatel schválí. Potom se zapíše do [seznamu modelů](/oblasti/scena/3d-modely/README.md#tbl-962dad).
