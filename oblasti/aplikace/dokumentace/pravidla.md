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
