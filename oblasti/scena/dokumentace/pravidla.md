# Pravidla scény

<a id="kd01733"></a>
## Odhad
Ve scéně se odhad odlišuje od změřené hodnoty.

<a id="k44a448"></a>
## Kolize
Kolizní sítě objektů a kamery mohou mít společné pouze povrchové body. Kolizní síť objektu je konvexní rozklad renderované sítě, obaluje ji a odchyluje se od ní nejvýš o dva milimetry. Kolizní síť kamery je koule se středem v kameře. Každé prolnutí je chyba.

Kolizní síť je nedílnou součástí objektu, vzniká i zaniká s ním.
