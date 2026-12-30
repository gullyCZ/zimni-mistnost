/* průřezy štípaných polen v mm: úhel klínu, poloměr, délka; střed kmene je v počátku, pak se posune do těžiště */
export const KUSY=[[100,82,330],[118,74,322],[92,88,335],[124,70,318],[104,80,326],[88,86,330],[112,72,320],[96,78,334],[110,70,316]];
export function prurez(i){const[u,r]=KUSY[i],A=u*Math.PI/180,L=[[0,0,'s']],n=14;const v=k=>1+.035*Math.sin(k*2.3+i*1.7)+.02*Math.sin(k*5.1+i);
 for(let k=0;k<=n;k++){const a=-A/2+A*k/n;L.push([r*v(a)*Math.cos(a),r*v(a)*Math.sin(a),'k'])}
 let S=0,X=0,Y=0;for(let k=0;k<L.length;k++){const[a,b]=L[k],[c,d]=L[(k+1)%L.length],w=a*d-c*b;S+=w;X+=(a+c)*w;Y+=(b+d)*w}const t=[X/3/S,Y/3/S];return{body:L.map(([x,y,m])=>[x-t[0],y-t[1],m]),dren:[-t[0],-t[1]],r}}
