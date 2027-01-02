# Pravidla aplikace

Pravidla platí pro každé [3D zobrazení](/oblasti/aplikace/dokumentace/definice.md#k5ec015).

<a id="k44a448"></a>
## Kolize
Kolizní sítě objektů, jejich dílů a kamery mohou mít společné pouze povrchové body. Kolizní síť objektu je konvexní rozklad renderované sítě, obaluje ji a odchyluje se od ní nejvýš o dva milimetry. Kolizní síť dílu, který se pohybuje vůči jinému dílu, je přímo jeho renderovaná síť. Kolizní síť kamery je koule o poloměru 3 cm se středem v kameře. Kolize se kontroluje při každém pohybu a pohyb se zastaví na dotyku. Každé prolnutí je chyba.

Kolizní síť je nedílnou součástí objektu, vzniká i zaniká s ním.

<a id="k357d3d"></a>
## Ovládání myší
- Kolečkem myši se kamera posouvá ve směru pohledu dopředu i zpět.
- Tažením pravým tlačítkem se kamera posouvá do stran, nahoru a dolů.
- Tažením levým tlačítkem za objekt, který se může hýbat, se pohybuje objektem, jinak se otáčí kamera.
- Kliknutím se díl vybere, s nástrojem v ruce se s ním provede úkon, ke kterému nástroj slouží.
- Kurzor je otevřená ruka, s nástrojem v ruce obrázek nástroje.
- Při otáčení kamery je kurzorem kruhová šipka, při jejím posunu zavřená ruka.
- Nad objektem, který se může hýbat, jsou kurzorem šipky ve směrech, kterými se hýbat může.

<a id="k134174"></a>
## Tlačítka
Nedostupné tlačítko je zašedlé a při najetí řekne v bublině proč.

<a id="k8a2ab9"></a>
## Vykreslování
- Obraz se kreslí, jen když se změní.
- Kreslí se všechno, co je vně [koule kamery](#k44a448).
- Svislý úhel záběru je normální, 49,3 stupně, nebo široký, 75 stupňů. Vodorovný je nejvýš 102 stupňů, v širším okně se podle něj svislý zmenší.
- Každý objekt osvětlují všechny zdroje světla a okolní světlo.
- Denní a okolní světlo má ve všech 3D zobrazeních stejné výchozí nastavení.
- Světlo, které vychází z modelu, je zdroj světla uložený v jeho GLB.
- Stíny se počítají ze zdrojů světla. Stín vrhá každý povrch, který nepropouští světlo.
- Sklo se kreslí dvěma vrstvami podle materiálu v GLB, bez druhého vykreslení toho, co je za ním. První vrstva zabarví a ztmaví, co je za sklem, druhá přičte odlesky.
