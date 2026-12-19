/** Full-screen triangle; needs no vertex buffers. */
export const fullscreenVertex = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

/** Backlit panel: a large warm light disc with a mottled surface. */
export const panelFragment = `#version 300 es
precision highp float;out vec4 o;uniform vec2 uR,uM;uniform float uAX,uAY,uAM,uT,uPW,uGX,uGY,uGF,uGB,uMot,uMS,uBl,uBs,uBf;uniform vec3 uL,uW,uE;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){float asp=uR.x/uR.y;vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;
 float n=fbm(p*uMS+vec2(0.,uT*.03));
 // huge light disc mostly off-screen; its rim sweeps across with the mouse
 float R=uBs+.6;vec2 C=vec2(R-asp*.25,uGY-.25)+vec2((uAX+uM.x*.35)*asp,uAY+uM.y*.35)+vec2(sin(uT*.21),cos(uT*.17))*.02;float d=length(p-C)-R;
 float rim=exp(-max(-d,0.)/max(uBf,.01));
 float edge=smoothstep(.0,-.015-uBf*.08,d);
 vec2 q=(p-vec2(uGX*asp,uGY))*vec2(uGF,.7);float g=exp(-dot(q,q)*1.5);
 float body=mix(g,g*.55,uBl*smoothstep(-.2,-1.6,d));
 float lum=clamp(uGB*edge*max(body,rim*.95)*(1.-uMot*.55+uMot*n*1.25),0.,1.);
 vec3 c=mix(uE,uW*.55,smoothstep(0.,.25,lum));c=mix(c,uW,smoothstep(.2,.55,lum));c=mix(c,uL,smoothstep(.5,.95,lum));c+=uL*pow(lum,5.)*.45;
 c+=uW*.08*exp(-max(d,0.)*6.)*(1.-edge);
 vec3 col=c*(1.-.5*smoothstep(.2,1.,length((p-vec2(uGX*asp,0.))*vec2(.9*uGF,.8))));
 o=vec4(col,1);}`;

// Normalised 9-tap Gaussian weights for the glass blur.
const rawWeights = Array.from({ length: 9 }, (_, i) =>
  Math.exp(-2 * ((i - 4) / 4) ** 2),
);
const weightSum = rawWeights.reduce((a, b) => a + b);
const W9 = rawWeights.map((w) => (w / weightSum).toFixed(6)).join(",");

/** Fluted glass: refracts the panel texture, then adds dispersion and grain. */
export const glassFragment = `#version 300 es
precision highp float;precision highp int;out vec4 o;
uniform sampler2D uT;uniform vec2 uR;uniform float uScale;
uniform float uRibs,uAng,uCurv,uIor,uThick,uDist,uDisp,uStreak,uAb,uDistort,uScatter,uTime,uG;
uniform float uGI,uGS,uCB,uFA,uFB,uAW,uBy,uRS,uPersp;
const float W9[9]=float[9](${W9});
const float PERM[9]=float[9](3.,6.,0.,5.,8.,2.,7.,1.,4.);
float h01(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return float(x)/4294967295.;}
vec2 B(vec2 e,float t){float s=6.2831853;float i=cos(e.x*.83*s+t*.7)*1.3,a=cos(e.y*.71*s-t*.6)*1.3;return vec2(cos(e.y*s+i+t),cos(e.x*s+a-t*.9+2.));}
float K(float x){float T=1./uIor;float t=clamp(x*uCurv,-.995,.995),s=t*t,i=sqrt(1.-s);float a=T*i-sqrt(1.-T*T*s);float r=a*t,u=a*i-T;float l=clamp(r*uIor,-.98,.98),n=sqrt(1.-l*l);return r/(-u)*uThick+l/n*uDist;}
vec3 tex(vec2 uv,float lod){return textureLod(uT,vec2(uv.x,1.-uv.y),lod).rgb;}
float hs(float x,float e){float s=clamp(x/max(e,1e-4),0.,1.);return s*s*(3.-2.*s);}
void main(){vec2 fc=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);uint px=uint(fc.x)|(uint(fc.y)<<16);
 vec2 O=vec2(cos(uAng),sin(uAng)),E=vec2(-O.y,O.x);vec2 i=(fc/uR-.5)*uR;float a=uR.x/uRibs;
 float xr=dot(i,O)/uR.y;float den=max(1.-uPersp*xr,.15);float psc=1./(den*den);
 float d=fract(xr/den*uR.y/a)*2.-1.;float off=K(d)*a*psc;vec2 h=i/uR.y;
 vec2 f=(B(h*.6,uTime*.17)*.65+B(h*1.7+5.,uTime*.41)*.35)*uDistort*uG;vec2 w=f*a;
 vec2 R=vec2(h01(px^0x1b873593u)-h01(px^0x2545f491u),h01(px^0x6c8e9cf5u)-h01(px^0x3c6ef372u))*uScatter*inversesqrt(dot(f,f)*4.+1.)*a;
 vec2 q=(i+w+R+O*off)/uR+.5;float Z=off*uDisp,ev=uStreak*a,ew=off*uAb;
 float lod=log2(max(max(ev*.25,abs(Z)*.5)*uScale,1.));vec3 col=vec3(0);
 if(uBy>.5){col=tex(fc/uR,0.);}else{
 for(int j=0;j<9;j++){float t=float(j-4)/4.;float pj=(PERM[j]+.5)/9.-.5;col+=tex(q+(E*ev*t+O*Z*pj)/uR,lod)*W9[j];}
 if(uAb>0.){float g=0.,b=0.;float lodA=log2(max(abs(ew)/9.*uScale,1.))+1.;
  for(int j=0;j<9;j++){float at=float(j-4)/4.*.866;float outp=(PERM[j]+.5)/9.;vec3 s=tex(q+(E*ev*at+O*ew*outp)/uR,max(lod,lodA));g+=s.g*(PERM[j]<8.?1./8.:0.);b+=s.b/9.;}
  col=vec3(col.r,g,b);}}
 if(uBy<.5&&uRS>0.){float sn=clamp(d*uCurv,-.995,.995);float cs=sqrt(1.-sn*sn);float F0=pow((uIor-1.)/(uIor+1.),2.);float F=F0+(1.-F0)*pow(1.-cs,5.);
  F=clamp(F*uRS*1.5,0.,1.);vec3 refl=textureLod(uT,vec2(.5,.5),8.).rgb*.25;col=col*(1.-F)+refl*F;}
 vec3 m=clamp(col,0.,1.);float gs=uGS,cell=max(floor(gs+.5),1.),gi=uGI*min(gs,1.);
 vec2 ga=fc/cell+.5,gc=floor(ga),gf=fract(ga);
 #define N(DX,DY) (h01(uint(gc.x+DX)|(uint(gc.y+DY)<<16))-h01((uint(gc.x+DX)|(uint(gc.y+DY)<<16))^0x5bd1e995u))
 float nz=mix(mix(N(0.,0.),N(1.,0.),gf.x),mix(N(0.,1.),N(1.,1.),gf.x),gf.y)*gi*.70710678;
 float c=max(max(m.r,m.g),m.b);float v=hs(c-uCB,uFA-uCB);float lum=dot(m,vec3(.2126,.7152,.0722));
 float bb=1.-(1.-uAW)*hs(lum-uFB,1.-uFB);float gr=min(nz*v*bb,1.-c);m*=gr/max(c,1e-4)+1.;
 uint dx=px*2u;m+=(h01(dx)-h01(dx+1u))/255.;o=vec4(m,1);}`;
