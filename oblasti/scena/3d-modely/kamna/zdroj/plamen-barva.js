/* Barva plamene z teploty: tenký závoj, světlejší proužky, dole žlutobílá, nahoře oranžová až do červena. */
export const BARVA=`
float ohK(sampler2D T,vec2 u,int i){vec3 d=texture2D(T,u).rgb;return i==0?d.r:i==1?d.g:d.b;}
vec4 plamen(sampler2D T,vec2 u,int i){vec2 e=vec2(1./408.,1./300.)*1.7;
 float t0=ohK(T,u,i),r1=ohK(T,u+vec2(e.x,0.),i),l1=ohK(T,u-vec2(e.x,0.),i),n1=ohK(T,u+vec2(0.,e.y),i),d1=ohK(T,u-vec2(0.,e.y),i),n2=ohK(T,u+vec2(e.x*.5,e.y*2.3),i),d2=ohK(T,u-vec2(e.x*.5,e.y*2.3),i);
 float t=t0*.26+(r1+l1)*.13+(n1+d1)*.14+(n2+d2)*.1;if(t<.004)return vec4(0.);
 float r=smoothstep(.03,.34,length(vec2(r1-l1,(n1-d1)*.5)));                /* okraj proužku, kde se plyn potkává se vzduchem */
 float h=clamp(t*1.12,0.,1.),z=smoothstep(.01,.16,t);
 float a=z*(.07+.34*h*h+.24*h+.36*r*smoothstep(.05,.4,t));
 vec3 c=mix(vec3(.50,.06,.004),vec3(.95,.215,.018),smoothstep(.0,.25,h));c=mix(c,vec3(1.,.40,.07),smoothstep(.2,.55,h));c=mix(c,vec3(1.,.72,.3),smoothstep(.5,1.,h));
 float s=a*(.8+1.25*h+.35*r);return vec4(1.-exp(-1.45*c*s),clamp(a*.7,0.,.85));}`;
