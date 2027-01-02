/* Denní a okolní světlo podle společných pravidel (/oblasti/aplikace/dokumentace/pravidla.md#k8a2ab9): jediné místo jeho výchozího nastavení.
   Použití: svetlo(THREE,RoomEnvironment,R,S,{stred:[x,y,z],rozsah}); rozsah = jak daleko od středu v metrech mají být stíny */
/* odkud světlo svítí; okolní = jeho nejsilnější zdroj ve výši očí, světlo č. 4 v RoomEnvironment z three.js */
export const SMERY={denni:[-.6,.83,.78],okolni:[-.462,8.89,14.52]};
export function svetlo(THREE,RoomEnvironment,R,S,{stred,rozsah:r}){
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.62;
const l=new THREE.DirectionalLight(0xffffff,1.3);l.target.position.set(...stred);l.position.set(...SMERY.denni).normalize().multiplyScalar(4.29*r).add(l.target.position);
l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.667*r,far:8.33*r});l.shadow.bias=-.0005;l.shadow.normalBias=.00267*r;l.shadow.radius=5;S.add(l,l.target);return l}
