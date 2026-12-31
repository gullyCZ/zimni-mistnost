# Vytvoření objektu scény
Vytvoření objektu scény zahrnuje výrobu jeho 3D modelu, schválení náhledu a vložení do scény.

<a id="k549af8"></a>
## Výroba 3D modelu
- Objekt se vyrobí samostatně ve složce `oblasti/scena/3d-modely/<objekt>`, zdroje jsou v podsložce `zdroj`.
- Vyrobí se podle fotek a naměřených rozměrů. Co není změřené, se označí jako odhad.
- `build.py` sestaví náhled `nahled.html` a `export.js` vyrobí 3D model `<objekt>.glb`.

<a id="k10ba05"></a>
## Schválení náhledu
- Uživateli se předloží náhled samotného objektu ještě mimo scénu ke schválení.
- Do scény se objekt vloží, až ho uživatel schválí.

<a id="kfeaed6"></a>
## Vložení do scény
- Objekt se přidá do scény a scéna se sestaví podle [popisu sestavení](/oblasti/scena/stranka-3d/CTI-ME.md#kd72673).
- V panelu dostane vlastní skupinu a jeho nastavení se ukládá do konfigurace.
- Do složky objektu se přidá `README.md` podle vzoru [Rabalux 8271 Oslo](/oblasti/scena/3d-modely/svetla/rabalux-8271-oslo/README.md). Objekt se zapíše do [seznamu modelů](/oblasti/scena/3d-modely/README.md#tbl-962dad).
