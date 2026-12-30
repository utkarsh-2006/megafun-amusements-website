// The maze as data, and the one idea everything rests on: a mirror image of a cell is that same cell drawn at its reflected place.
// Sizes are chosen for a comfortable, believable room around a 1.68 m visitor. They are ours, not a specification.
export const S=2.4, D=.115, W=.72, SPR=1.45, RISE=1.3, H=3.4, R3=Math.sqrt(3), IN=S/(2*R3);
export const V=[[-S/2,-IN],[S/2,-IN],[0,2*IN]];                         // one triangle, centred
export const N=[[0,-1],[R3/2,.5],[-R3/2,.5]];                           // outward normal of each side
export const T=[[1,0],[-.5,R3/2],[-.5,-R3/2]];                          // direction along each side
// The room: two rows of five triangles, a1-a5 (front) and b1-b5 (back). Every side not listed here is a mirror.
// Way through: a1 a2 a3 b3 b4 b5 a5 a4. One dead end: b2 b1. The arrangement is ours, not a survey of an installation.
export const OPEN=['a1a2','a2a3','a3b3','b3b4','b4b5','b5a5','a5a4','b3b2','b2b1'], START='a1', FINISH='a4';
const VIOLET=['b4','b5','a5'];
export function plan(){
  const cells=[],at=new Map();
  for(let j=0;j<2;j++) for(let c=1;c<=5;c++){ const f=(c+j)%2,q={id:cells.length,name:'ab'[j]+c,c,j,f,x:S*(c-3)/2,y:S*R3/2*(j-1)+(f?2*IN:IN),mirror:7,near:[-1,-1,-1]}; q.zone=VIOLET.includes(q.name)?1:0; cells.push(q); at.set(q.name,q); }
  const id=(j,c)=>at.get('ab'[j]+c)?.id??-1; // near[k] is the triangle beyond side k
  for(const q of cells){ q.near=q.f?[id(q.j+1,q.c),id(q.j,q.c-1),id(q.j,q.c+1)]:[id(q.j-1,q.c),id(q.j,q.c+1),id(q.j,q.c-1)];
    for(let k=0;k<3;k++){ const o=q.near[k]; if(o>=0&&OPEN.some(e=>e===q.name+cells[o].name||e===cells[o].name+q.name)) q.mirror&=~(1<<k); } }
  return cells;
}
const I=[1,0,0,1,0,0]; // x'=a x+c y+e, y'=b x+d y+f
export const ap=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
export const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
export const sgn=q=>q.f?-1:1; export const out=(q,p)=>[q.x+sgn(q)*p[0],q.y+sgn(q)*p[1]];
export const flip=(q,k)=>{const n=N[k].map(v=>v*sgn(q)),d=q.x*n[0]+q.y*n[1]+IN; return [1-2*n[0]*n[0],-2*n[0]*n[1],-2*n[0]*n[1],1-2*n[1]*n[1],2*d*n[0],2*d*n[1]]};
export function cellAt(cells,p){ let b=null,bd=1e9; for(const q of cells){ const l=[(p[0]-q.x)*sgn(q),(p[1]-q.y)*sgn(q)], m=Math.max(...N.map(n=>l[0]*n[0]+l[1]*n[1])); if(m<bd){bd=m;b=q} } return b.id }
const TAU=Math.PI*2, wrap=(a,m)=>m+((a-m+Math.PI)%TAU+TAU)%TAU-Math.PI;
/** Every stretch of maze the eye can see, directly or by any number of reflections. Each entry: cell, where it appears, and the slice of view it fills. */
export function see(cells,eye,start,yaw,half,{steps=40,mirrors=99,least=.0007}={}){
  const res=[{q:cells[start],m:I,r:0,l:0,n:0,step:0,from:-1,all:true}];
  for(let i=0;i<res.length&&i<4000;i++){ const v=res[i]; if(v.step>=steps) continue;
    const odd=v.m[0]*v.m[3]-v.m[1]*v.m[2]<0;
    for(let k=0;k<3;k++){ if(k===v.from) continue; const mir=v.q.mirror>>k&1; if(mir&&v.n>=mirrors) continue;
      const c=[N[k][0]*IN,N[k][1]*IN]; let a=ap(v.m,out(v.q,[c[0]-T[k][0]*W,c[1]-T[k][1]*W])), b=ap(v.m,out(v.q,[c[0]+T[k][0]*W,c[1]+T[k][1]*W])); if(odd)[a,b]=[b,a];
      const x=a[0]-eye[0],y=a[1]-eye[1],X=b[0]-eye[0],Y=b[1]-eye[1]; if(x*Y-y*X<=0) continue;
      const mid=v.all?yaw:(v.r+v.l)/2; let r=wrap(Math.atan2(y,x),mid),l=wrap(Math.atan2(Y,X),mid); if(l<r) { if(v.all&&half<3) { if(l>-half+yaw) r-=TAU; else l+=TAU } else l+=TAU; }
      if(v.all){ if(half<3){r=Math.max(r,yaw-half);l=Math.min(l,yaw+half)} } else { r=Math.max(r,v.r); l=Math.min(l,v.l) }
      if(l-r<least) continue;
      res.push({q:mir?v.q:cells[v.q.near[k]],m:mir?mul(v.m,flip(v.q,k)):v.m,r,l,n:v.n+(mir?1:0),step:v.step+1,from:k,all:false});
    } }
  return res;
}
/** The opening's outline, o metres outside it: up one side, over the point, down the other. */
export const CC=(RISE*RISE-W*W)/(2*W), RR=W+CC; // the arch is two circle arcs of radius RR, centred CC beyond the middle line
const LEGS=[0,.07,.3,.6,.9,1.2], ARC=16;
export function curve(o){const R=RR+o,a=Math.acos(CC/R),L=LEGS.map(h=>[W+o,h]);for(let i=0;i<=ARC;i++)L.push([R*Math.cos(a*i/ARC)-CC,SPR+R*Math.sin(a*i/ARC)]);return[...L,...L.slice(0,-1).reverse().map(([x,y])=>[-x,y])]}
/** How far along the outline each of its points is, from one foot over the point to the other. */
const ALONG=curve(0).reduce((L,p,i,c)=>(L.push(i?L[i-1]+Math.hypot(p[0]-c[i-1][0],p[1]-c[i-1][1]):0),L),[]); export const AROUND=ALONG[ALONG.length-1];
/** Numbers for each corner: x y z, side, kind, along the side, height, along the arch, across the arch, direction it faces (3). */
export const STRIDE=12;
/** One triangle of maze. Kinds: 0 frame, 1 dark band, 2 panel above, 3 floor, 4 floor strip, 5 ceiling, 6 mirror pane, 7 cut faces, 8 ceiling light, 9 its rim. */
export function mesh(){
  const P=[],F=[],v=(p,k,kind,u=0,h=0,a=0,b=0,n=[0,0,0])=>{P.push(p[0],p[1],p[2],k,kind,u,h,a,b,...n);return P.length/STRIDE-1},quad=(a,b,c,d)=>F.push(a,b,c,a,c,d);
  const O=S/2-R3*D-W, rails=[[O,0,0],[O,D,0],[.075,D,0],[.055,D-.022,0],[.018,D-.022,0],[0,D-.034,0],[0,.016,1],[0,0,1]];
  for(let k=0;k<3;k++){ const pt=(u,h,d)=>[T[k][0]*u+N[k][0]*(IN-d),T[k][1]*u+N[k][1]*(IN-d),h], dir=(u,h,d)=>{const l=Math.hypot(u,h,d)||1;return[(T[k][0]*u-N[k][0]*d)/l,(T[k][1]*u-N[k][1]*d)/l,h/l]}, flat=dir(0,0,1);
    const row=(L,d,kind,n=()=>flat,b=0,along)=>L.map(([u,h],i)=>v(pt(u,h,d),k,kind,u,h,along?along[i]:0,b,n(i))), join=(a,b)=>{for(let j=0;j<a.length-1;j++)quad(a[j],a[j+1],b[j+1],b[j])};
    // the frame: a moulding that follows the outline. Each strip faces out from the wall (d) and towards or away from the opening (o).
    const c0=curve(0),nor=c0.map((_,j)=>{const p=c0[Math.max(0,j-1)],q=c0[Math.min(c0.length-1,j+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[1]-p[1])/l,-(q[0]-p[0])/l]}); let b=0; // nor: away from the opening
    for(let i=0;i<rails.length-1;i++){const [a,da]=rails[i],[c,dc,kd]=rails[i+1],w=Math.hypot(c-a,dc-da),no=(da===dc?0:dc>da?1:-1)*Math.abs(dc-da)/w,nd=Math.abs(c-a)/w,n=j=>dir(nor[j][0]*no,nor[j][1]*no,nd);join(row(curve(a),da,kd,n,b,ALONG),row(curve(c),dc,kd,n,b+w,ALONG));b+=w}
    // the block at the point of the arch
    const hi=SPR+RISE,ho=curve(O)[LEGS.length+ARC][1],z=D+.016; for(const s of [1,-1]){const L=[[0,hi+.016],[s*.052,hi-.014],[s*.082,ho-.062],[0,ho-.014]],m=ALONG[LEGS.length+ARC],f=L.map(([u,h])=>v(pt(u,h,z),k,0,u,h,m,-1,flat));quad(...f);
      for(const [i,j] of [[0,1],[1,2],[2,3]]){const e=[L[j][1]-L[i][1],-(L[j][0]-L[i][0])].map(x=>x*s),n=dir(e[0],e[1],0),q=[[i,z],[j,z],[j,D-.03],[i,D-.03]].map(([t,d])=>v(pt(...L[t],d),k,0,...L[t],m,-1,n));quad(...q)}}
    // the panels above and beside it
    const e=curve(O),top=e.filter(p=>p[1]>=SPR-1e-9),lev=[0,.34,.7,1].map(t=>row(top.map(([u,h])=>[u,h+(H-h)*t]),.004,2)); for(let i=0;i<3;i++)join(lev[i],lev[i+1]);
    for(const s of [1,-1]){const hs=[0,.07,.75,1.5,2.2,2.8,H],x=[W+O,S/2].map(u=>row(hs.map(h=>[s*u,h]),.004,2));join(x[0],x[1])}
    const st=[-W+.02,-.36,0,.36,W-.02].map(u=>[u,.003]),up=()=>[0,0,1];join(row(st,.030,4,up),row(st,.046,4,up));
    const c=curve(0),m=v(pt(0,1.2,0),k,6,0,1.2,0,0,flat),r=row(c,0,6);for(let j=0;j<r.length;j++)F.push(m,r[j],r[(j+1)%r.length]);
  }
  for(const [h,kind,n] of [[0,3,14],[H,5,2]]){const id=[];for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const a=i/n,b=j/n,c=1-a-b;(id[i]??=[])[j]=v([V[0][0]*c+V[1][0]*a+V[2][0]*b,V[0][1]*c+V[1][1]*a+V[2][1]*b,h],0,kind,0,0,0,0,[0,0,h?-1:1])}
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){F.push(id[i][j],id[i+1][j],id[i][j+1]);if(j<n-i-1)F.push(id[i+1][j],id[i+1][j+1],id[i][j+1])}}
  const baked=P.length/STRIDE;for(let k=0;k<3;k++){const pt=(u,h,d)=>[T[k][0]*u+N[k][0]*(IN-d),T[k][1]*u+N[k][1]*(IN-d),h];
    for(const s of [1,-1]){const m=v(pt(s*S/2,1.05,0),k,7),L=rails.map(([o,d])=>v(pt(s*(W+o),1.05,d),k,7));for(let i=0;i<L.length-1;i++)F.push(m,L[i],L[i+1])} // cut faces, seen only from above
  }
  const ring=(r,z,kind)=>Array.from({length:32},(_,i)=>v([r*Math.cos(i*Math.PI/16),r*Math.sin(i*Math.PI/16),z],0,kind,0,0,0,0,[0,0,-1])),c=v([0,0,H-.05],0,8),a=ring(.36,H-.05,8),d=ring(.36,H-.055,9),e=ring(.40,H-.055,9),g=ring(.40,H,9);for(let i=0;i<32;i++){const j=(i+1)%32;F.push(c,a[i],a[j]);quad(d[i],d[j],e[j],e[i]);quad(e[i],e[j],g[j],g[i])}
  return{baked,P:new Float32Array(P),F:new Uint16Array(F)};
}
