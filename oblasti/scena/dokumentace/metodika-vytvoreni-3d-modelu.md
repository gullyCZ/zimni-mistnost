# Metodika vytvoření 3D modelu
Vytvoření 3D modelu zahrnuje jeho výrobu a schválení náhledu. Vzorem je [Rabalux 8271 Oslo](/oblasti/scena/3d-modely/svetla/rabalux-8271-oslo/README.md).

<a id="kdbc0e2"></a>
## ID modelu
- Každý model má jedinečné ID, stejné jako název jeho složky.
- Model nese ID v sobě a na dotaz ho vrátí.

<a id="k5b3296"></a>
## Složka modelu
```
<id>/
├── README.md
├── <id>.glb       model pro Blender
├── nahled.html    náhled k otáčení
├── nahled.png     obrázek
└── zdroj/
    ├── <id>.js    model, stejný jako ve scéně
    ├── page.js    stránka náhledu
    ├── build.py   sestaví náhled
    └── export.js  vyrobí model pro Blender
```

<a id="kc2d5dd"></a>
## README modelu
- **Obrázek:** náhled modelu hned pod nadpisem
- **Místnost:** odkaz na objekt v místnosti
- **Rozměry (cm):** odhady jsou označené
- **Soubory:** odkazy na model pro stránku, model pro Blender, náhled a zdroj

<a id="k549af8"></a>
## Výroba
- Model se vyrobí samostatně podle fotek a naměřených rozměrů.

<a id="k10ba05"></a>
## Schválení
- Uživateli se předloží náhled samotného modelu ještě mimo scénu ke schválení.
- Model je hotový, až ho uživatel schválí. Potom se zapíše do [seznamu modelů](/oblasti/scena/3d-modely/README.md#tbl-962dad).
