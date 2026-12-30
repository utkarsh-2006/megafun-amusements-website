// How the mirror room is coloured. The light on every surface was worked out beforehand (Blender Cycles) and travels with the model; everything else here is drawn, not photographed.
import { W, SPR, H, IN, N, CC, RR, AROUND } from './room.js';
const f = (x) => { const t = String(+x.toFixed(6)); return /[.e]/.test(t) ? t : t + '.'; }, vec = (a) => a.map((n) => `vec2(${f(n[0])},${f(n[1])})`);
/** Light kept by one bounce in a mirror. */
export const SILVER = [0.885, 0.93, 0.91];
/** The red lamps, as bright as in the photograph of the maze under red light. */
export const RED_GAIN = 1.7;
const HEAD = `#version 300 es
precision highp float; precision highp int;
#define W ${f(W)}
#define IN ${f(IN)}
#define SPR ${f(SPR)}
#define H ${f(H)}
const vec2 N[3]=vec2[3](${vec(N)}); const vec3 SILVER=vec3(${SILVER.map(f)}),LAMP=vec3(.70,.72,1.),RED=vec3(1.,.10,.05);
uniform mat4 uVP; uniform vec3 uEye,uBody; uniform float uTop,uDebug; uniform vec2 uScale,uGlow; // uGlow: how far the ultraviolet and the red lamps are turned up
uint mix_(uint x){ x^=x>>16; x*=0x7feb352dU; x^=x>>15; x*=0x846ca68bU; return x^(x>>16); }
float pick(ivec3 k,uint n){ return float(mix_(uint(k.x+97)+mix_(uint(k.y+7)+mix_(uint(k.z)*8u+n)))>>8)/16777216.; } // whole numbers: the same on every graphics chip, so the still picture and the model agree
vec3 silver(float n){ return pow(mix(SILVER,vec3(SILVER.r),uGlow.y/(uGlow.x+uGlow.y)),vec3(n)); } // the glass favours green a little at every bounce; red light has next to none to favour, so deep reflections stay red
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
`;
// One stretch of maze as it is drawn: where the real one stands, the reflections applied to it, and the slice of view it may fill.
const INST = `layout(location=3) in vec3 pose; layout(location=4) in vec4 mA; layout(location=5) in vec2 mT; layout(location=6) in vec4 cut; layout(location=7) in vec4 info; // cell, zone, bounces, mirrors
out vec3 vDir,vReal; out vec2 vL; flat out vec4 vI,vCut; flat out vec3 vEye,vPose;
vec4 place(vec3 real){ mat2 m=mat2(mA.xy,mA.zw); vL=(real.xy-pose.xy)*pose.z; vReal=real; vec3 P=vec3(m*real.xy+mT,real.z); vDir=P-uEye; vI=info; vCut=cut; vPose=pose; vEye=vec3((uEye.xy-mT)*m,uEye.z); return uVP*vec4(P,1); }
`;
const CUT = `in vec3 vDir,vReal; in vec2 vL; flat in vec4 vI,vCut; flat in vec3 vEye,vPose; out vec4 o;
void cut(){ float e=.0004*length(vDir.xy); if(vCut!=vec4(0)&&(vCut.x*vDir.y-vCut.y*vDir.x<-e||vDir.x*vCut.w-vDir.y*vCut.z<-e)) discard; }
void put(vec3 c){ o=vec4(pow(c*silver(vI.z),vec3(.4545))+(h2(gl_FragCoord.xy)-.5)/255.,1); }
`;
export const ROOM_V = HEAD + `layout(location=0) in vec3 p; layout(location=1) in vec4 i; layout(location=9) in vec2 along; layout(location=10) in vec3 n; uniform sampler2D uLight;
` + INST + `out vec3 vC,vR,vN; out vec4 vU; flat out vec2 vK;
void main(){ gl_Position=place(vec3(pose.xy+pose.z*p.xy,p.z)); vK=i.xy; vU=vec4(i.zw,along); vN=vec3(n.xy*pose.z,n.z); int c=int(info.x+.5); vec3 t=texelFetch(uLight,ivec2(gl_VertexID,c),0).rgb,r=texelFetch(uLight,ivec2(gl_VertexID,c+10),0).rgb; vC=t*t*uScale.x*uGlow.x; vR=r*r*uScale.y*uGlow.y;
  bool pane=i.y>5.5&&i.y<6.5, lid=(i.y>4.5&&i.y<5.5)||i.y>7.5, cap=i.y>6.5&&i.y<7.5; if(uTop<.5?(pane||cap):(lid||(pane&&mod(floor(info.w/exp2(i.x)),2.)<.5))) gl_Position=vec4(2,2,2,1); }`;
export const ROOM_F = HEAD + CUT + `in vec3 vC,vR,vN; in vec4 vU; flat in vec2 vK;
// The coloured marks on the frames, and the joints between their moulded pieces. s: which real frame this is, so every reflection shows the same marks.
vec3 paint(vec3 c,vec2 q,float s,float px){ vec3 lit=vec3(0); float a=min(q.x,${f(AROUND)}-q.x);
  for(int k=0;k<3;k++){ float d=a-(k==0?.72:k==1?SPR:2.2); c*=1.-.55*(1.-smoothstep(.0022,.0022+px,abs(d)))*min(1.,.005/px)+.16*smoothstep(0.,.004,d)*(1.-smoothstep(.006,.012+px,d)); }
  { float j=max(vC.r,max(vC.g,vC.b)),k=dot(c,vec3(1))/max(dot(vC+vR,vec3(1)),1e-5); lit=vec3(j,vR.r,0.)*k; }
  float side=step(.115,q.y), w=side>.5?.103:.115, y=q.y-side*.115; vec2 g=vec2(.118,w), id=vec2(floor(q.x/g.x),floor(y/w)+side); ivec3 key=ivec3(ivec2(id),int(s+.5)); float z=pick(key,0u); if(z<.46||id.y>2.5) return c;
  float t=pick(key,1u), u=pick(key,2u), an=(u-.5)*2.2; vec2 d=(fract(vec2(q.x,y)/g)-.5)*g-(vec2(t,u)-.5)*vec2(.05,.034); d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;
  float e; vec3 m; if(t<.36){ e=(length(d/vec2(.027,.021))-1.)*.021; m=vec3(.03,.11,1.); } else { vec2 b=abs(d)-vec2(.020+.008*u,.0105); e=max(b.x,b.y); m=t<.60?vec3(1.,.34,.07):t<.82?vec3(.42,.06,.86):vec3(.04,.62,.62); }
  m=m*lit.x*.95+vec3(1.,.045,.022)*(t<.36?2.1:t<.60?2.6:1.6)*lit.y; // under the red lamps every mark glows red, brighter than the frame
  return mix(c,m,(1.-smoothstep(-px*.5,px*.5+.0008,e))*.92*min(1.,.02/px)); }
void main(){ cut(); float k=vK.y; vec3 c=vC+vR; float px=length(fwidth(vU.zw))*.8+1e-5; if(uTop>.5&&vReal.z>1.0505) discard;
  if(uDebug>.5){ o=vec4(vReal,vI.x+1.); return; }
  if(k<.5&&vU.w>=0.) c=paint(c,vU.zw,vI.x*3.+vK.x,px);
  if(k>1.5&&k<2.5){ float w=vU.x*46.,p=fwidth(w); c*=1.+.30*sin(w)*(1.-smoothstep(.8,2.6,p)); }                               // the dark lining hangs in fine folds
  if(k>7.5) c=k<8.5?vec3(.62,.64,1.)*1.1*uGlow.x+vec3(1.,.20,.12)*.6*uGlow.y:vec3(.012,.012,.03);
  if(uTop>.5){ c=c*1.15+.012; if(k>6.5) c=vec3(.40,.43,.52); else if(k>5.5) c=mix(vec3(.30,.42,.60),vec3(.72,.82,.94),smoothstep(-.25,.25,sin((vU.x+vU.y*.8)*5.)-.55)*.6+.15*vU.y); if(k>5.5) c*=vec3(uGlow.x)+vec3(.72,.17,.13)*uGlow.y; }
  else if(k<4.5){ vec3 n=normalize(vN),v=normalize(vEye-vReal),l=vec3(vPose.xy,H)-vReal; float far=dot(l,l); l/=sqrt(far); vec3 b=normalize(l+v); float edge=pow(1.-max(dot(n,v),0.),4.);  // a satin sheen under the lamp
    c+=(LAMP*uGlow.x+RED*.25*uGlow.y)*(k>2.5?.09:.075)*pow(max(dot(n,b),0.),k>2.5?90.:38.)*max(l.z,0.)*(1.+4.*edge)*min(1.,4./far); }
  if(k>2.5&&k<4.5){ vec2 d=vReal.xy-uBody.xy; float a=cos(uBody.z),s=sin(uBody.z); d=vec2(a*d.x+s*d.y,-s*d.x+a*d.y); float r=length(d); c*=1.-.62*exp(-r*r/.045)-.22*exp(-r*r/.22); }  // the visitor's shadow on the floor
  put(c); }`;
export const BODY_V = HEAD + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 col; layout(location=8) in vec2 limb; uniform float uWalk,uStride;
` + INST + `out vec3 vN,vA; out vec2 vO;
void bend(inout vec3 q,inout vec3 m,float x,float z,float a,float w){ a*=w; float c=cos(a),s=sin(a); vec2 d=vec2(q.x-x,q.z-z); q.x=x+c*d.x-s*d.y; q.z=z+s*d.x+c*d.y; m.xz=vec2(c*m.x-s*m.z,s*m.x+c*m.z); }
void main(){ vec3 q=p,m=n; float w=limb.x; if(w>.5){ float g=w<1.5?1.:w<2.5?-1.:-.8,ph=sin(uWalk)*g*uStride;
    if(w<2.5){ bend(q,m,0.,.48,-.75*max(0.,sin(uWalk+(g>0.?1.9:5.04)))*uStride,1.-smoothstep(.40,.56,p.z)); bend(q,m,-.01,.90,.42*ph,1.-smoothstep(.72,.96,p.z)); } else bend(q,m,-.03,1.34,.38*ph,1.-smoothstep(1.24,1.36,p.z)); }
  q.z+=.012*(cos(uWalk*2.)-1.)*uStride; float c=cos(uBody.z),s=sin(uBody.z); mat2 r=mat2(c,s,-s,c); gl_Position=place(vec3(r*q.xy+uBody.xy,q.z)); vN=vec3(r*m.xy,m.z); vA=col.rgb*col.rgb; vO=vec2(col.a,limb.y/255.); }`;
export const BODY_F = HEAD + CUT + `in vec3 vN,vA; in vec2 vO; uniform vec3 uProbe[18],uLamp[2];
vec3 cube(int h,vec3 n){ vec3 s=n*n; int b=h*6; return uProbe[b+(n.x>0.?0:1)]*s.x+uProbe[b+(n.y>0.?2:3)]*s.y+uProbe[b+(n.z>0.?4:5)]*s.z; }
void main(){ cut(); if(uTop<.5&&max(dot(vL,N[0]),max(dot(vL,N[1]),dot(vL,N[2])))>IN) discard; // each triangle of maze shows the part of the visitor standing in it
  if(uDebug>.5){ o=vec4(vReal,vI.x+1.); return; } vec3 n=normalize(vN); float z=vReal.z; vec3 l=z<1.?mix(cube(0,n),cube(1,n),clamp((z-.35)/.65,0.,1.)):mix(cube(1,n),cube(2,n),clamp((z-1.)/.6,0.,1.));
  l*=.84*mix(.02,1.,vO.x); for(int i=0;i<2;i++){ vec3 d=vec3(uLamp[i].xy,H-.03)-vReal; float r=dot(d,d),q=sqrt(r); l+=(LAMP*uGlow.x+RED*.25*uGlow.y)*uLamp[i].z*3.648*max(dot(n,d)/q,0.)*(d.z/q)/r*vO.y; } // light from around, then the lamps overhead
  vec3 c=vA*l; if(uTop>.5) c=c*1.6+vA*.05; put(c); }`;
// The mirror's own surface: a polished edge, a fine seam against the frame, and the faint film every real mirror has. It stays with the glass while the reflection moves behind it.
export const PANE_V = HEAD + `layout(location=0) in vec3 p; layout(location=1) in vec4 i;
` + INST + `out vec2 vU; flat out float vS; void main(){ gl_Position=place(vec3(pose.xy+pose.z*p.xy,p.z)); vU=i.zw; vS=i.x; if(mod(floor(info.w/exp2(i.x)),2.)<.5) gl_Position=vec4(2,2,2,1); }`;
export const PANE_F = HEAD + CUT + `in vec2 vU; flat in float vS;
float ns(vec2 p){ vec2 i=floor(p),g=fract(p); g=g*g*(3.-2.*g); return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),g.x),g.y); }
void main(){ cut(); float u=abs(vU.x),e=min(vU.y,vU.y<SPR?W-u:${f(RR)}-length(vec2(u+${f(CC)},vU.y-SPR))),px=fwidth(e)+.0004; vec2 g=normalize(cross(dFdx(vDir),dFdy(vDir)).xy+1e-9); float face=max(.18,abs(dot(g,normalize(vDir).xy)));
  float seam=1.-smoothstep(.006,.006+px,e), bevel=smoothstep(.006,.006+px,e)*(1.-smoothstep(.026,.026+px,e)), line=1.-smoothstep(0.,.0016+px,abs(e-.026)), film=.35+.65*ns(vU*vec2(3.,1.7)+vS*7.+vI.x*3.); film*=.7+.3*ns(vU*vec2(46.,9.)); film+=.5*(1.-smoothstep(.0,.35,vU.y));
  vec3 air=mix(vec3(.16,.42,.55),vec3(.50,.20,.62),vI.y)*uGlow.x+vec3(.60,.10,.06)*uGlow.y; air*=silver(vI.z); vec3 add=air*((vI.z<.5?.0075:.002)*film/face*.55+.05*bevel*(.55+.45*sign(vU.x))+.16*line*min(1.,.0016/px*1.6)); o=vec4(pow(add,vec3(.62)),clamp(.9*seam*min(1.,.006/px)+.10*bevel,0.,1.)); }`;
