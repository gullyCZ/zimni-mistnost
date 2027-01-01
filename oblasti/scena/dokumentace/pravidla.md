# Pravidla scény

<a id="kd01733"></a>
## Odhad
Ve scéně se odhad odlišuje od změřené hodnoty.

<a id="k44a448"></a>
## Kolize
Kolizní sítě objektů, jejich dílů a kamery mohou mít společné pouze povrchové body. Kolizní síť objektu je konvexní rozklad renderované sítě, obaluje ji a odchyluje se od ní nejvýš o dva milimetry. Kolizní síť dílu, který se pohybuje vůči jinému dílu, je přímo jeho renderovaná síť. Kolizní síť kamery je koule se středem v kameře. Kolize se kontroluje při každém pohybu a pohyb se zastaví na dotyku. Každé prolnutí je chyba.

Kolizní síť je nedílnou součástí objektu, vzniká i zaniká s ním.
