// What moves on the land: machines that carry their weight, the marks they leave, the water they break.
window.ALIVE=X=>{
const {T,R,S,U,DM,LIGHT,NOISE,OUT,C,shader,add,pass,flat,land,rocks,dice,mix,sat,ss,V3}=X, PI=Math.PI, G=9.8;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), wrap=a=>{a=(a+PI)%(2*PI); return a<0?a+PI:a-PI};
const gz=(x,y)=>Math.max(land(x,y),-.13), wetAt=(x,y)=>land(x,y)<.012;
const KEEP={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,transparent:true,depthWrite:false};
// ------------------------------------------------ the ground that remembers: marks (stay for minutes), pushes (this instant), waves (a grid of water)
const rtn=(w,h)=>{const r=new T.WebGLRenderTarget(w,h,{depthBuffer:false,type:T.HalfFloatType}); return r};
let mkRT=rtn(1280,1280), mkB=rtn(1280,1280), hgtRT=rtn(1024,1024), hgB=rtn(1024,1024), wA=rtn(640,640), wB=rtn(640,640); const lvRT=rtn(512,512);
for(const r of [mkRT,mkB,lvRT,wA,wB]){R.setRenderTarget(r); R.setClearColor(0,0); R.clear()}
// the window goes where you go, six metres at a time; what it holds slides across, and only the new edge is worked out
const slide=pass('uniform sampler2D tex;uniform vec2 off;void main(){vec2 u=v+off;gl_FragColor=(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec4(0.):texture2D(tex,u);}',{off:{value:new T.Vector2()}}); let placed=false;
const height=(rt,x0,y0,x1,y1)=>{if(x1<=x0||y1<=y0)return; X.landP.m.uniforms.at.value.set(DM.x,DM.y,DM.s); rt.scissorTest=true; rt.scissor.set(x0,y0,x1-x0,y1-y0); R.setRenderTarget(rt); R.render(X.landP.s,flat); rt.scissorTest=false; rt.scissor.set(0,0,rt.width,rt.height)};
const follow=(x,y,fx,fy)=>{const cx=x+fx*27-48,cy=y+fy*27-48; if(placed&&Math.abs(cx-DM.x)<5&&Math.abs(cy-DM.y)<5)return; const nx=Math.round(cx/6)*6,ny=Math.round(cy/6)*6,dx=nx-DM.x,dy=ny-DM.y; if(placed&&!dx&&!dy)return; DM.x=nx; DM.y=ny; U.dm.value.set(nx,ny,DM.s);
 const mv=(a,b)=>{slide.m.uniforms.tex.value=a.texture; slide.m.uniforms.off.value.set(dx/DM.s,dy/DM.s); R.setRenderTarget(b); R.render(slide.s,flat)};
 if(!placed||Math.abs(dx)>90||Math.abs(dy)>90){height(hgtRT,0,0,1024,1024)} else {mv(hgtRT,hgB); [hgtRT,hgB]=[hgB,hgtRT]; const k=1024/DM.s,a=Math.round(Math.abs(dx)*k)+1,b=Math.round(Math.abs(dy)*k)+1; if(dx)dx>0?height(hgtRT,1024-a,0,1024,1024):height(hgtRT,0,0,a,1024); if(dy)dy>0?height(hgtRT,0,1024-b,1024,1024):height(hgtRT,0,0,1024,b)}
 if(placed){mv(mkRT,mkB); [mkRT,mkB]=[mkB,mkRT]; mv(wA,wB); [wA,wB]=[wB,wA]} placed=true; U.hgt.value=hgtRT.texture; U.mk.value=mkRT.texture; U.wav.value=wA.texture};
U.mk.value=mkRT.texture; U.lv.value=lvRT.texture; U.hgt.value=hgtRT.texture; U.wav.value=wA.texture;
const dabs=(fs,blend)=>{const N=96, d=new Float32Array(N*8), ib=new T.InstancedInterleavedBuffer(d,8), g=new T.InstancedBufferGeometry(); ib.setUsage(T.DynamicDrawUsage); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('c',new T.InterleavedBufferAttribute(ib,4,0)); g.setAttribute('k',new T.InterleavedBufferAttribute(ib,4,4));
 const m=new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,transparent:true,...blend,vertexShader:`uniform vec3 dm;attribute vec4 c,k;varying vec2 e;varying vec4 K;varying vec2 cs;void main(){e=position.xy;K=k;cs=vec2(cos(k.x),sin(k.x));vec2 p=e*c.zw;p=vec2(cs.x*p.x-cs.y*p.y,cs.y*p.x+cs.x*p.y)+c.xy;gl_Position=vec4((p-dm.xy)/dm.z*2.-1.,0.,1.);}`,fragmentShader:'uniform sampler2D grain;varying vec2 e;varying vec4 K;varying vec2 cs;float tn(vec2 p){return texture2D(grain,p/32.).r;}vec2 turn(vec2 v){return vec2(cs.x*v.x-cs.y*v.y,cs.y*v.x+cs.x*v.y);}'+fs}), q=new T.Mesh(g,m), s=new T.Scene(); q.frustumCulled=false; s.add(q); let n=0;
 return {put:(x,y,rx,ry,a,amt,ty=0,ex=0)=>{if(n<N)d.set([x,y,rx,ry,a,amt,ty,ex],8*n++)}, draw:(rt,clear)=>{if(!n&&!clear)return; R.setRenderTarget(rt); if(clear){R.setClearColor(0,0); R.clear()} if(n){ib.needsUpdate=true; g.instanceCount=n; const ac=R.autoClear; R.autoClear=false; R.render(s,flat); R.autoClear=ac} n=0}}};
const addB={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}, overB={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
// K: angle, how much, shape (0 round sole, 1 slab, 2 track), extra
const mark=dabs(`void main(){float r=K.z<.5?length(e):max(abs(e.x),abs(e.y))*.9+length(e)*.12;r+=(tn(e*5.+K.x*9.+K.w)-.5)*.22;float a=smoothstep(1.,.80,r)*K.y;vec2 d=K.z>1.5?turn(vec2(1.,sign(e.y)*.25)):turn(normalize(e+.0001))*smoothstep(.05,.8,length(e));gl_FragColor=vec4(a*smoothstep(.95,.55,r)*smoothstep(.5,.9,K.y),d*a,a);}`,overB);
const push=dabs(`void main(){float r=length(e);vec2 d=turn(e/(r+.001));float a=K.z<.5?exp(-r*r*2.6)*smoothstep(1.,.8,r):exp(-pow((r-K.w)/.16,2.))*(1.-K.w)*smoothstep(1.,.86,r);gl_FragColor=vec4(d*a*K.y,0.,0.);}`,addB);
const poke=dabs(`void main(){float r=length(e)*1.7;gl_FragColor=vec4(K.y*(1.-1.6*r*r)*exp(-r*r*1.5)*smoothstep(1.,.85,length(e)),0.,0.,0.);}`,addB);
const fade=(()=>{const m=pass('void main(){gl_FragColor=vec4(0.,0.,0.,.0016);}'); Object.assign(m.m,{transparent:true,...overB}); return m})(); let fadeT=0;
const wave=pass(`uniform sampler2D tex,hgt;uniform float rainA;void main(){vec2 e=vec2(1./640.);vec2 t=texture2D(tex,v).rg;float l=texture2D(tex,v+vec2(e.x,0.)).r+texture2D(tex,v-vec2(e.x,0.)).r+texture2D(tex,v+vec2(0.,e.y)).r+texture2D(tex,v-vec2(0.,e.y)).r-4.*t.r;
 float h=(2.*t.r-t.g+.16*l)*.9875+l*.012; h*=smoothstep(.05,-.01,texture2D(hgt,v).r)*smoothstep(0.,.02,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));gl_FragColor=vec4(clamp(h,-1.,1.),t.r,0.,1.);}`);
// ------------------------------------------------ bits: drops, torn blades, dust. Thrown once, then only gravity
const NP=2200, pd=new Float32Array(NP*12), pb=new T.InstancedInterleavedBuffer(pd,12); pb.setUsage(T.DynamicDrawUsage); let pi=0, pDirty=false; for(let i=0;i<NP;i++)pd[i*12+3]=-99;
{const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); for(const [n,o] of [['p0',0],['v0',4],['k',8]])g.setAttribute(n,new T.InterleavedBufferAttribute(pb,4,o)); g.instanceCount=NP;
 const m=add(new T.Mesh(g,shader(LIGHT+`attribute vec4 p0,v0,k;uniform float time,wind;varying vec2 e;varying vec4 K;varying vec3 P;varying float ag,s;
 void main(){e=position.xy;K=k;float a=time-p0.w,L=v0.w;ag=a/L;P=p0.xyz;float sz=k.x;vec3 vel=v0.xyz;
  if(k.y<.5){P+=vel*a-vec3(0.,0.,4.9*a*a);vel.z-=9.8*a;sz*=1.-.45*ag;}                       // water
  else if(k.y<1.5){float q=(1.-exp(-2.4*a))/2.4;P+=vel*q+vec3(.5*wind*a,0.,-1.1*a*a-.2*a);}   // blades
  else {float q=(1.-exp(-3.2*a))/3.2;P+=vel*q+vec3(.45*wind*a,0.,.16*a);sz*=.45+1.5*sqrt(ag);}   // dust
  if(a<0.||ag>1.||P.z<-.04)sz=0.; s=shade(P);
  vec4 c=viewMatrix*vec4(P,1.);vec2 o=e*sz; if(k.y<.5){vec2 d=(viewMatrix*vec4(vel,0.)).xy;float l=length(d);d/=l+.001;o=d*e.y*sz*(1.+min(2.6,l*.34))+vec2(-d.y,d.x)*e.x*sz*.62;} else if(k.y<1.5){float r=k.z*40.+a*(k.z-.5)*22.,cs=cos(r),sn=sin(r);o=vec2(cs*e.x*sz*.22-sn*e.y*sz,sn*e.x*sz*.22+cs*e.y*sz);}
  c.xy+=o;gl_Position=projectionMatrix*c;}`,LIGHT+FIELDf()+`varying vec2 e;varying vec4 K;varying vec3 P;varying float ag,s;void main(){float r=length(e),n=tn(e*3.+K.z*77.);lt_=1.-s;vec3 c;
  if(K.y<.5){if(r+(n-.5)*.5>.92)discard;c=mix(fgL,vec3(1.),.5);c=mix(mix(c*vec3(.55,.72,.95),c,step(.42,n+e.y*.25)),c*liC,lt_*.6);c=mix(c,c*vec3(.62,.66,.86),s*.7);}
  else if(K.y<1.5){if(max(abs(e.x),abs(e.y))>1.-.6*abs(e.y))discard;c=air(grass(.25+.5*K.z,s),P);}
  else {if(r>.55+n*.55-ag*ag*.75)discard;c=mix(${C('#e8cfae')},${C('#c9a894')},step(.5,n+e.y*.3));c=mix(c,${C('#8f7f9e')},s*.75);c=air(c,P);}
  ${OUT}}`),),6); m.name='bits'}
function FIELDf(){return 'uniform sampler2D ramp;vec3 grass(float t,float s){t=clamp(t,0.,1.)*.996+.002;return mix(texture2D(ramp,vec2(t,.25)).rgb,texture2D(ramp,vec2(t,.75)).rgb,s);}'}
const bit=(x,y,z,vx,vy,vz,life,size,kind)=>{pd.set([x,y,z,U.time.value,vx,vy,vz,life,size,kind,Math.random(),0],pi*12); pi=(pi+1)%NP; pDirty=true};
// the sheet of water a heavy foot throws up: a torn crown
const NC=14, cd=new Float32Array(NC*8).fill(-99), cb=new T.InstancedInterleavedBuffer(cd,8); let ci=0;
{const A=40,B=7,P=[],I=[]; for(let j=0;j<=B;j++)for(let i=0;i<=A;i++)P.push(i/A,j/B,0); for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i; I.push(a,a+1,a+A+2,a,a+A+2,a+A+1)}
 const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); g.setIndex(I); g.setAttribute('p0',new T.InterleavedBufferAttribute(cb,4,0)); g.setAttribute('k',new T.InterleavedBufferAttribute(cb,4,4)); g.instanceCount=NC;
 add(new T.Mesh(g,shader(NOISE+LIGHT+`attribute vec4 p0,k;uniform float time;varying vec2 e;varying vec3 P;varying float ag,sd,s;void main(){e=position.xy;float a=time-p0.w,L=.42+.22*sqrt(k.x);ag=a/L;sd=k.y;float th=e.x*6.2832,h=e.y;vec2 d=vec2(cos(th),sin(th));
  float w=.55+.9*(pn(vec3(d*1.6,sd*9.))+.5),up=k.x*k.z*w*sin(min(1.,ag)*3.1416)*1.05,r=k.x*(.72+.75*sqrt(max(ag,0.)))+h*up*.55;P=vec3(p0.xy+d*r,p0.z+h*up-.02);if(ag<0.||ag>1.)P=vec3(0.,-50.,-50.);s=shade(P+vec3(0.,0.,.2));gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,NOISE+LIGHT+`varying vec2 e;varying vec3 P;varying float ag,sd,s;void main(){vec2 d=vec2(cos(e.x*6.2832),sin(e.x*6.2832));float n=pn(vec3(d*3.6,sd*7.+e.y*.8)),m=pn(vec3(d*9.,e.y*2.4-ag*2.+sd*3.));
  if(e.y>.98+n*1.1-ag*.55+m*.35||m*1.1+n*.5>.62-ag*.62)discard;lt_=1.-s;vec3 c=mix(fgL,vec3(1.),.55);c=mix(c*vec3(.50,.70,.92),c,step(.05,m+e.y*.5-.25));c=mix(c*mix(vec3(1.),liC,.5),c*vec3(.60,.64,.84),s*.7);${OUT}}`)),6)}
const crown=(x,y,r,h)=>{cd.set([x,y,.0,U.time.value,r,Math.random(),h,0],ci*8); ci=(ci+1)%NC; cb.needsUpdate=true};
const shocks=[], shake={z:0,v:0};
// a weight comes down here. f: 0 to 1.6
const hit=(x,y,r,f,o={})=>{const w=wetAt(x,y), rnd=Math.random, z=gz(x,y), edge=.10;
 if(w){poke.put(x,y,r*1.9+.25,r*1.9+.25,0,-.55*Math.min(1,f)); if(f>.25){crown(x,y,r,.55+f*.75); const n=Math.round(26+70*f*Math.min(1.4,r)); for(let i=0;i<n;i++){const a=rnd()*2*PI,q=.6+rnd()*.5,s=(1.1+2.6*rnd())*(.45+.55*f),u=(1.6+4.0*rnd()*rnd()+1.2*rnd())*(.42+.55*f); bit(x+Math.cos(a)*r*q,y+Math.sin(a)*r*q,.02,Math.cos(a)*s,Math.sin(a)*s,u,1.5,.030+.075*rnd()*rnd()+.02*f,0)}}}
 else {mark.put(x,y,r*(o.l||1.12),r*(o.w||1.12),o.a||0,Math.min(1,.62+.4*f),o.t||0,rnd()*20); if(f>.25){const n=Math.round(10+18*f); for(let i=0;i<n;i++){const a=rnd()*2*PI,s=.6+1.8*rnd()*f; bit(x+Math.cos(a)*r,y+Math.sin(a)*r,z+.10,Math.cos(a)*s,Math.sin(a)*s,.8+2.2*rnd()*f,1.0+rnd()*.7,.07+.09*rnd(),1)}
   for(let i=0;i<7*f+2;i++){const a=rnd()*2*PI,s=1.2+1.8*rnd()*f; bit(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,z+.06,Math.cos(a)*s,Math.sin(a)*s,.15+.35*rnd(),.7+.6*rnd(),(.16+.20*rnd())*(.6+.6*r),2)}}}
 if(f>.25){shocks.push({x,y,r:2.2+3.4*f+r,t:0,d:.55+.35*f,f:.9*f}); const d=Math.hypot(x-U.eye.value.x,y-U.eye.value.y); shake.v-=f*f*r*1.1/(1+d*.10)}};
// ------------------------------------------------ paint for a machine: three flat tones, dry brush, bright bevels. No line anywhere
const MP=LIGHT+`uniform float time;float hw(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
uniform vec3 pal[12];uniform float glowI[12];varying vec3 N,p,W;varying vec4 q;
void main(){int id=int(q.y+.5);vec3 b=pal[0];float gl=0.;for(int i=0;i<12;i++)if(i==id){b=pal[i];gl=glowI[i];}
 vec3 m=N/(length(N)+1e-5),v=normalize(cameraPosition-W);if(dot(m,v)<-.05)m=-m;float S1=mix(.55,.22,smoothstep(3.,14.,HT));vec2 g=(vec2(p.x+p.y*.6,p.z*1.15+p.y*.35))*S1*5.;
 float n1=tn(g),n2=tn(g*vec2(2.7,3.1)+9.),dry=tn(g*vec2(1.1,5.)+17.),str=tn(vec2((p.x-p.y*.7)*5.,p.z*.55)*S1*2.+3.);
 float s=shade(W+m*.10),k=dot(m,SUN)+(n1-.5)*.36+(n2-.5)*.12,li=smoothstep(.12,.16,k)*(1.-s),up=dot(m,normalize(vec3(-.34,-.52,.78)))+(n1-.5)*.34+(dry-.5)*.14; lt_=li;
 float dk=1.-smoothstep(.02,.12,dot(b,vec3(.33))); b*=.94+.12*step(.5,n1*.6+n2*.4);
 // plain wear: thin paint where hands and stones get to it, dust low down. Never a line
 b=mix(b,b*.80+vec3(.10,.085,.075),smoothstep(.62,.68,str*.6+n2*.4)*.45*(1.-gl)); b=mix(b,b*vec3(.80,.70,.66)+vec3(.05,.035,.02),smoothstep(.55,.0,(W.z-GZ)/HT*2.6+(n1-.5)*.7)*.55*(1.-gl));
 vec3 c=b*vec3(.40,.40,.64); c=mix(c,b*vec3(.60,.60,.84),smoothstep(-.10,-.05,up)); c=mix(c,b*vec3(.78,.78,.98)+.012,smoothstep(.46,.51,up));
 vec3 l=mix(b*vec3(1.03,.99,.95),min(b*1.30+.05,vec3(1.1)),smoothstep(.70,.75,k)); c=mix(c,l,li);
 c+=dk*(vec3(.014,.017,.045)+vec3(.040,.050,.090)*smoothstep(.20,.26,up)+vec3(.09,.10,.12)*smoothstep(.72,.78,up));
 c*=mix(.52,1.,smoothstep(.10,.62,q.z+(n2-.5)*.22)); c=mix(c,c*vec3(.74,.94,1.02)+vec3(.010,.028,.036),smoothstep(.1,.7,-m.z)*.7);
 float e=smoothstep(.35,.8,q.w)*smoothstep(.34,.46,n2*.6+dry*.4); c=mix(c,min(b*1.45+.10,vec3(1.15)),e*mix(.34,.75,li));
 float f=1.-max(dot(m,v),0.),wt=wet*smoothstep(.50,.60,tn(vec2((p.x-p.y)*2.2,p.z*.5+drift.y*60.)+31.)+f*.25+max(m.z,0.)*.18); c=air(c*mix(vec3(.50,.56,.72),vec3(1.),smoothstep(.10,.55,dot(liC,vec3(.33)))),W); if(wet>.3){float w1=smoothstep(.3,1.,wet);vec3 hi=mix(fgL,vec3(1.),.68)*min(vec3(1.15),liC*1.05+.16),on=normalize(cross(dFdx(p),dFdy(p))+1e-9),an=abs(on);
  float big=smoothstep(3.,13.,HT),b1=tn(vec2((p.x-p.y)*.9,p.z*.55)*mix(1.5,.62,big)+4.),b2=tn(vec2((p.x+p.y)*3.1,p.z*.30)*mix(1.3,.55,big)+21.);
  c*=mix(vec3(1.),vec3(.58,.63,.74),w1*(.70+.30*smoothstep(-.3,.5,m.z)));c=max(mix(vec3(dot(c,vec3(.33))),c,1.+.38*w1),0.);                                                    // soaked paint is deeper
  vec3 rr=reflect(-v,normalize(m+vec3(b1-.5,b2-.5,b1-.5)*vec3(.42,.30,.22)));float sd=dot(rr,SUN),up_=rr.z*.62+(b1-.5)*.62+(b2-.5)*.50;                                             // the film of water, never quite flat
  float sh=smoothstep(.26,.31,up_),hot=smoothstep(.80,.83,sd+(b1-.5)*.25),ed=smoothstep(.42,.70,q.w)*smoothstep(-.35,.25,m.z+.6*dot(m,SUN)+.2);
  vec3 sk=mix(fgF*vec3(.86,.98,1.16),fgL,.40+.35*smoothstep(.3,.8,rr.z))*min(vec3(1.1),liC*.9+.25); c=mix(c,mix(c,sk,.42),w1*sh*(.5+.5*f)*smoothstep(-.45,.1,m.z)); c=mix(c,sk*1.06,w1*smoothstep(.60,.635,up_)*(.52+.4*f)*smoothstep(-.05,.35,m.z));                                                 // the sky lies on it in two hard-edged tones
  c=mix(c,hi*1.18,w1*hot*(1.-.7*s)*.85); c=mix(c,hi*1.15,w1*ed*.58); c+=hi*w1*pow(f,3.5)*.30;                                                                                       // the sun, a white glint; and every wet edge
  float cs=mix(5.5,2.3,big),fl=step(.6,an.z);vec2 u=fl>.5?p.xy:an.x>an.y?p.yz:p.xz;float seen=w1*smoothstep(.17,.07,length(fwidth(u))*cs);
  float col=floor(u.x*cs*1.6),hc=hw(vec2(col,5.)),dx_=abs(fract(u.x*cs*1.6)-.5+(hc-.5)*.5),y0=u.y*cs*.42+time*(.35+.9*hc)+hc*9.,yy=fract(y0),on_=step(.70,hw(vec2(col,floor(y0))))*(1.-fl);                 // a few drops run, each with its tail
  if(seen>.01){c+=hi*seen*on_*(smoothstep(.10,.03,dx_)*smoothstep(.12,.16,yy)*smoothstep(.75,.2,yy)*.24+smoothstep(.17,.09,length(vec2(dx_,(yy-.12)*3.)))*.62);
   vec2 g=u*cs,i=floor(g),h=vec2(hw(i),hw(i+41.)),o=fract(g)-.5-(h-.5)*vec2(.5,.35);float rad=.12+.17*h.y,r=length(o*vec2(1.,.8))/rad;                                              // a bead: dark above, a bright foot, one spark
   if(h.x>.62&&r<1.){c*=mix(1.,.70,seen*smoothstep(-.1,.7,o.y/rad));c+=hi*seen*(smoothstep(.36,.24,length(o/rad-vec2(-.28,.34)))*.95+smoothstep(.55,.85,r)*smoothstep(.1,-.6,o.y/rad)*.34);}}
  vec2 cl=floor(W.xy*4.),fr=fract(W.xy*4.)-.5;float hh=hw(cl),tt=time*2.1+hh*9.;c=mix(c,hi*1.1,w1*step(.55,hw(cl+floor(tt)*.37))*smoothstep(.07,.03,abs(length(fr)-.42*fract(tt)))*smoothstep(.8,.1,fract(tt))*smoothstep(.45,.75,m.z)*.7);}
 c=mix(c,b*(1.5+1.2*(1.-dot(shC,vec3(.33)))),gl); ${OUT}}`;
const MT=(()=>{const a=MP.indexOf('uniform vec3 pal[12]'),b=MP.indexOf(' vec3 m=N/(length(N)'),c=MP.indexOf(' // plain wear'),d=MP.indexOf(' vec3 c=b*vec3(.40'); return MP.slice(0,a)+`uniform sampler2D map;uniform float gain;varying vec3 N,p,W;varying vec4 q;varying vec2 uv_;
void main(){vec3 b=texture2D(map,uv_).rgb;float gl=0.,lu=dot(b,vec3(.33));b=mix(vec3(lu),b,1.22);b*=gain*(1.+.45*smoothstep(.06,.22,lu)*(1.-smoothstep(.5,.85,lu)));
`+MP.slice(b,c).replace('+(n1-.5)*.36+(n2-.5)*.12','+(n1-.5)*.16+(n2-.5)*.07').replace('+(n1-.5)*.34+(dry-.5)*.14','+(n1-.5)*.15+(dry-.5)*.10').replace('b*=.94+.12*step(.5,n1*.6+n2*.4);','b*=.97+.05*step(.5,n1*.6+n2*.4);')+` b=mix(b,b*vec3(.80,.70,.66)+vec3(.05,.035,.02),smoothstep(.40,.0,(W.z-GZ)/HT*2.6+(n1-.5)*.7)*.45);
`+MP.slice(d).replace('b*vec3(.40,.40,.64)','b*vec3(.47,.47,.63)').replace('b*vec3(.60,.60,.84)','b*vec3(.70,.70,.87)').replace('b*vec3(.78,.78,.98)+.012','b*vec3(.92,.92,1.06)+.012')})();
const DEPTHF='void main(){gl_FragColor=vec4(1.);}';
const loads=new T.LoadingManager();
const makeT=(id,o)=>{const np=o.parts.length, by=X.bytes(o.v), ib=new T.InterleavedBuffer(new Int16Array(by.buffer),12), g=new T.BufferGeometry(), fb=X.bytes(o.f); g.setIndex(new T.BufferAttribute(o.big?new Uint32Array(fb.buffer):new Uint16Array(fb.buffer),1));
 for(const [n,s,k] of [['position',3,0],['n',3,3],['a',4,6],['t',2,10]])g.setAttribute(n,new T.InterleavedBufferAttribute(ib,s,k,true));
 const map=new T.TextureLoader(loads).load(o.tex); map.colorSpace=T.SRGBColorSpace; map.flipY=false; map.anisotropy=8;
 const pm=Array.from({length:np},()=>new T.Matrix4()), H=o.box[1][2], un={pm:{value:pm},map:{value:map},gain:{value:o.gain||1},GZ:{value:0}};
 const vs=`attribute vec3 n;attribute vec4 a;attribute vec2 t;uniform mat4 pm[${np}];varying vec3 N,p,W;varying vec4 q;varying vec2 uv_;void main(){int i=int(a.x*32767.+.5),j=int(a.y*32767.+.5);p=position*${(+o.scale).toFixed(5)};vec4 w=mix(pm[i]*vec4(p,1.),pm[j]*vec4(p,1.),a.z);N=mix(mat3(pm[i])*n,mat3(pm[j])*n,a.z);W=w.xyz;q=vec4(0.,0.,a.w,0.);uv_=vec2(t.x,1.-t.y);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const mat=shader(vs,`uniform float GZ;const float HT=${H.toFixed(2)};`+MT,un,T.DoubleSide), dm=shader(vs,DEPTHF,un,T.DoubleSide), mesh=new T.Mesh(g,mat); mesh.frustumCulled=false;
 return {id,o,kind:o.kind,mesh,mat,dm,pm,un,H,box:o.box,spec:o.spec}};
const make=(id,o)=>{if(o.tex)return makeT(id,o); const np=o.parts.length, by=X.bytes(o.v), ib=new T.InterleavedBuffer(new Int16Array(by.buffer),10), g=new T.BufferGeometry(), fb=X.bytes(o.f); g.setIndex(new T.BufferAttribute(o.big?new Uint32Array(fb.buffer):new Uint16Array(fb.buffer),1));
 for(const [n,s,k] of [['position',3,0],['n',3,3],['a',4,6]])g.setAttribute(n,new T.InterleavedBufferAttribute(ib,s,k,true));
 const pm=Array.from({length:np},()=>new T.Matrix4()), H=o.box[1][2], un={pm:{value:pm},pal:{value:Array.from({length:12},(_,i)=>X.lin(o.paints[i]||'#888888'))},glowI:{value:Array.from({length:12},(_,i)=>(o.glow||[]).includes(i)?1:0)},GZ:{value:0}};
 const vs=`attribute vec3 n;attribute vec4 a;uniform mat4 pm[${np}];varying vec3 N,p,W;varying vec4 q;void main(){vec4 A=a*32767.;int i=int(A.x+.5);mat4 M=pm[i];p=position*${(+o.scale).toFixed(5)};N=mat3(M)*n;vec4 w=M*vec4(p,1.);W=w.xyz;q=vec4(A.x,A.y,a.z,a.w);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const mat=shader(vs,`uniform float GZ;const float HT=${H.toFixed(2)};`+MP,un,T.DoubleSide), dm=shader(vs,DEPTHF,un,T.DoubleSide), mesh=new T.Mesh(g,mat); mesh.frustumCulled=false; mesh.renderOrder=0;
 return {id,o,kind:o.kind,mesh,mat,dm,pm,un,H,box:o.box}};
// ------------------------------------------------ bodies
const M4=()=>new T.Matrix4(), Q=()=>new T.Quaternion(), Zx=new T.Vector3(0,0,1), Yx=new T.Vector3(0,1,0), Xx=new T.Vector3(1,0,0);
const SPEC={ // speed, step time, stride, how high a foot goes, how hard it lands, spring of the body
 walk4:{v:1.5,T:.66,st:1.5,h:.75,f:.9,w:6.2,z:.42,tau:.55,tr:.55}, walk2:{v:2.1,T:1.18,st:3.7,h:1.7,f:1.45,w:3.6,z:.40,tau:.9,tr:.34}, roll:{v:5.6,w:7,z:.34,tau:.62}, hover:{v:10,w:4,z:.5,tr:2.8}};
const list=[], byId={};
const reg=(id,o,extra={})=>{const m={...make(id,o),...extra}; init(m); return m};
const init=m=>{const o=m.o; Object.assign(m,{out:false,held:false,x:0,y:0,tx:0,ty:0,yaw:0,tyaw:0,vx:0,vy:0,lift:0,vl:0,z:0,vz:0,roll:0,vr:0,pit:0,vp:0,sx:0,sy:0,vsx:0,vsy:0,lag:[0,0],vlag:[0,0],spin:0,odo:0,track:0,t:Math.random()*9,sp:SPEC[m.kind]});
 m.sp={...m.sp,...(m.spec||{})}; m.R=Math.max(o.box[1][0]-o.box[0][0],o.box[1][1]-o.box[0][1])/2; m.hot=o.box[1][2];
 m.feet=(o.legs||[]).map(l=>{const P=k=>new T.Vector3(...o.parts[l[k]].pivot), h=P('thigh'),k=P('shin'),a=P('foot'), d=a.clone().sub(h), u=k.clone().sub(h), b=u.clone().addScaledVector(d,-u.dot(d)/d.lengthSq()); if(b.length()<.02)b.set(1,0,0); b.normalize();
  const n=d.clone().normalize().cross(b).normalize(); return {l,h,k,a,l1:u.length(),l2:a.clone().sub(k).length(),b,n,sole:new T.Vector3(a.x,a.y,0),hm:new T.Vector3(...(l.home||[a.x,a.y]),0),p:V3(),from:V3(),to:V3(),u:-1,yaw:0,y0:0,y1:0,rest:0,r:l.r||.5}}); m.ph=0; m.idle=true; m.f=0; m.om=0; m.want=null; m.side=0; m.gear=1;
 list.push(m); byId[m.id]=m; m.mesh.visible=false; S.add(m.mesh)};
const home=(m,f,x=m.x,y=m.y,w=m.yaw)=>{const c=Math.cos(w),s=Math.sin(w); return [x+c*f.hm.x-s*f.hm.y,y+s*f.hm.x+c*f.hm.y]};
const plant=m=>{for(const f of m.feet){const [x,y]=home(m,f); f.p.set(x,y,gz(x,y)); f.u=-1; f.yaw=m.yaw} m.z=m.feet.length?m.feet.reduce((a,f)=>a+f.p.z,0)/m.feet.length-(m.o.low||0):gz(m.x,m.y)};
const gzW=(x,y,r)=>(gz(x,y)*2+gz(x+r,y)+gz(x-r,y)+gz(x,y+r)+gz(x,y-r))/6;
const spring=(x,v,to,w,z,dt)=>{v+=(w*w*(to-x)-2*z*w*v)*dt; return [x+v*dt,v]};
const q1=Q(),q2=Q(),q3=Q(),m1=M4(),m2=M4(),m3=M4(),v1=V3(),v2=V3(),v3=V3(),v4=V3(),v5=V3(),v6=V3(),v7=V3();
const frameM=(out,u,n)=>{v7.crossVectors(u,n).normalize(); return out.makeBasis(u,n,v7)};
const about=(out,par,piv,q)=>{m3.makeRotationFromQuaternion(q); m3.setPosition(v1.set(...piv).applyQuaternion(q).multiplyScalar(-1).add(v2.set(...piv))); return out.multiplyMatrices(par,m3)};
const pose=m=>{const o=m.o, pm=m.pm, z=m.z+m.lift, piv=[0,0,m.H*.45]; q1.setFromAxisAngle(Zx,m.yaw); q2.setFromAxisAngle(Yx,m.pit); q3.setFromAxisAngle(Xx,m.roll); q2.multiply(q3);
 m1.makeRotationFromQuaternion(q1).setPosition(m.x+m.sx,m.y+m.sy,z); const root=about(M4(),m1,piv,q2.clone()), qb=q1.clone().multiply(q2), done={};
 o.parts.forEach((p,i)=>{const par=p.parent<0?root:pm[p.parent]; pm[i].copy(par)});
 (o.sway||[]).forEach(s=>{done[s.part]=q2.clone().setFromAxisAngle(v1.set(...s.axis).normalize(),(s.deg*PI/180)*clamp(-(m.vp||0)*2.2*s.axis[1]-(m.vr||0)*2.2*s.axis[0]+.22*Math.sin(U.time.value*1.7+s.part)*(.4+U.wind.value*.5),-1.6,1.6))});
 (o.wheels||[]).forEach((w,i)=>{done[w.part]=Q().setFromAxisAngle(Zx,m.wa?.[i]||0).multiply(Q().setFromAxisAngle(Yx,m.wr?.[i]||0))}); if(m.boxPart!=null)done[m.boxPart]=Q().setFromEuler(new T.Euler(m.lag[0],m.lag[1],0));
 const leg=new Set(); m.feet.forEach(f=>['hip','thigh','shin','foot'].forEach(k=>leg.add(f.l[k])));
 o.parts.forEach((p,i)=>{if(leg.has(i))return; const par=p.parent<0?root:pm[p.parent]; if(done[i])about(pm[i],par,p.pivot,done[i]); else pm[i].copy(par); const w=(o.wheels||[]).findIndex(w=>w.part===i); if(w>=0&&m.wz)pm[i].elements[14]+=m.wz[w]});
 for(const f of m.feet){const l=f.l, hp=o.parts[l.hip].parent, base=hp<0?root:pm[hp]; const H=v3.copy(f.h).applyMatrix4(base); qb.setFromRotationMatrix(base);
  const fq=Q().setFromAxisAngle(Zx,f.yaw).multiply(Q().setFromAxisAngle(Yx,f.peel||0)), A=v4.copy(f.a).sub(f.sole).applyQuaternion(fq).add(f.p); if(m.lift>.02)A.z+=m.lift;
  const d=v5.copy(A).sub(H); let L=d.length(); const mx=(f.l1+f.l2)*.992; if(L>mx){d.multiplyScalar(mx/L); L=mx; A.copy(H).add(d)} const mn=Math.abs(f.l1-f.l2)*1.02+.05; if(L<mn){d.multiplyScalar(mn/L); L=mn; A.copy(H).add(d)}
  const D=d.clone().multiplyScalar(1/L), d0=f.a.clone().sub(f.h).normalize().applyQuaternion(qb), rq=Q().setFromUnitVectors(d0,D), n=f.n.clone().applyQuaternion(qb).applyQuaternion(rq); n.addScaledVector(D,-n.dot(D)).normalize(); const b=n.clone().cross(D).normalize();
  const x=(f.l1*f.l1-f.l2*f.l2+L*L)/(2*L), hh=Math.sqrt(Math.max(0,f.l1*f.l1-x*x)), K=H.clone().addScaledVector(D,x).addScaledVector(b,hh);
  const seg=(i,p0,p1,P0,P1)=>{frameM(m1,p1.clone().sub(p0).normalize(),f.n); frameM(m2,P1.clone().sub(P0).normalize(),n); m2.multiply(m1.transpose()); m3.makeTranslation(-p0.x,-p0.y,-p0.z); pm[i].copy(m2).setPosition(P0).multiply(m3)};
  seg(l.thigh,f.h,f.k,H,K); seg(l.shin,f.k,f.a,K,A);
  const nb=n.clone().applyQuaternion(qb.clone().invert()), dz=wrap(Math.atan2(nb.y,nb.x)-Math.atan2(f.n.y,f.n.x)); about(pm[l.hip],base,o.parts[l.hip].pivot,Q().setFromAxisAngle(Zx,dz));
  m2.makeRotationFromQuaternion(fq).setPosition(A); m3.makeTranslation(-f.a.x,-f.a.y,-f.a.z); pm[l.foot].copy(m2).multiply(m3)}
 m.un.GZ.value=m.z+m.lift};
// ------------------------------------------------ where a machine may stand
const clear=(m,x,y)=>{for(let k=0;k<4;k++){for(const o of rocks){if(o.big)continue; const c=Math.cos(o.rot||0),s=Math.sin(o.rot||0),rx=o.rx*.95+m.R*.62,ry=o.ry*.95+m.R*.62,dx=x-o.x,dy=y-o.y,u=(c*dx+s*dy)/rx,v=(c*dy-s*dx)/ry,l=Math.hypot(u,v); if(l<1){const q=1/Math.max(l,.05); x=o.x+(c*u*rx-s*v*ry)*q; y=o.y+(s*u*rx+c*v*ry)*q}}
 for(const o of list)if(o!==m&&o.out){const r=(m.R+o.R)*.82,dx=x-o.tx,dy=y-o.ty,l=Math.hypot(dx,dy); if(l<r){const q=r/Math.max(l,.05); x=o.tx+(l<.05?r:dx*q); y=o.ty+dy*q}} const l=Math.hypot(x,y); if(l>126){x*=126/l;y*=126/l}} return [x,y]};
// ------------------------------------------------ one moment. Nothing here has a destination: a machine is asked for a direction, and its legs or wheels work out the rest
// Walkers. The body never stops between steps: each leg has its place in the cycle and swings while the others carry. A foot is put down where the body
// will be when it bears the weight, turned the way the body will face by then, so a bend taken while walking costs nothing and a turn on the spot is slow, step by step
// The thumb is a direction over the land and how much of it. It is read from the screen as it stands right now; the body turns to look where it is going
const push_=(m,dt,tau)=>{const w=m.want, sp=m.sp, on=!!w&&w.m>.01, h=m.yaw+(m.nose||0); let e=0; if(on){e=wrap(w.a-h); if(Math.abs(e)>2.4&&m.side&&Math.sign(e)!==m.side)e+=2*PI*m.side; else m.side=Math.sign(e)||1} else m.side=0;
 let tx=0,ty=0; if(on){const V=sp.v*w.m; if(m.feet.length){const q=wrap(w.a-h), fw=Math.cos(q), f=V*(fw>0?fw:fw*.30), l=V*.30*Math.sin(q), c=Math.cos(h), s=Math.sin(h); tx=c*f-s*l; ty=s*f+c*l} else {tx=Math.cos(w.a)*V; ty=Math.sin(w.a)*V}}                 // legs walk where they face: sideways or back they only manage a short step, so the more it has to turn the less it covers
 const k=1-Math.exp(-dt/tau), ax=tx-m.vx, ay=ty-m.vy; m.vx+=ax*k; m.vy+=ay*k; if(!on&&Math.hypot(m.vx,m.vy)<.03)m.vx=m.vy=0;
 const wT=on?clamp((e-m.om*.16)*3.2,-sp.tr,sp.tr):0; m.om+=(wT-m.om)*(1-Math.exp(-dt/.20)); if(!on&&Math.abs(m.om)<.01)m.om=0; m.yaw+=m.om*dt; m.x+=m.vx*dt; m.y+=m.vy*dt;
 const c=Math.cos(m.yaw+(m.nose||0)),s=Math.sin(m.yaw+(m.nose||0)); m.f=c*m.vx+s*m.vy; return {on,tx,ty,af:c*ax+s*ay,al:c*ay-s*ax,wT}};
const GAIT={2:{sw:.42,off:[0,.5],k:.86},4:{sw:.31,off:[.75,.25,0,.5],k:1}};
const walk=(m,dt)=>{const sp=m.sp, N=m.feet.length, four=N>2, g=GAIT[four?4:2], o=push_(m,dt,four?.28:.42), want=o.on, c=Math.cos(m.yaw), s=Math.sin(m.yaw), adv=Math.min(1,Math.hypot(m.vx,m.vy)/sp.v), moving=want||m.vx!==0||m.vy!==0||m.om!==0;
 const C=sp.T/g.sw*g.k, turn=Math.min(1,Math.abs(m.om)/sp.tr), eff=sat(Math.max(adv,turn)), rate=(.62+.38*eff+.45*turn)/C, air=m.feet.filter(f=>f.u>=0).length;
 let err=0,far=-1; m.feet.forEach((f,i)=>{if(f.u>=0){f.e=0;return} const [hx,hy]=home(m,f); f.e=Math.hypot(hx-f.p.x,hy-f.p.y)+Math.abs(wrap(m.yaw-f.yaw))*Math.hypot(f.hm.x,f.hm.y)*.5; if(f.e>err){err=f.e;far=i}});
 const tol=.10*sp.st, busy=moving||air>0||err>tol; if(busy&&m.idle){let k=far<0?0:far; if(moving&&!four&&Math.abs(o.wT)>.3)k=o.wT<0?0:1; m.ph=1-g.off[k]-1e-4; m.idle=false} if(!busy)m.idle=true;
 if(busy){const d=rate*dt*(!moving&&!air?3:1), p0=m.ph; m.ph+=d; m.feet.forEach((f,i)=>{const a0=((p0+g.off[i])%1+1)%1, a1=((m.ph+g.off[i])%1+1)%1; if(a1<a0&&f.u<0&&(moving||f.e>tol)){f.u=0; f.from.copy(f.p); f.to.copy(f.p); f.y0=f.y1=f.yaw; f.new=true;
   if(wetAt(f.p.x,f.p.y))for(let q=0;q<10;q++){const a=Math.random()*6.28; bit(f.p.x+Math.cos(a)*f.r*.7,f.p.y+Math.sin(a)*f.r*.7,.1+Math.random()*.3,Math.cos(a)*.4,Math.sin(a)*.4,.5+Math.random(),1,.03+.03*Math.random(),0)}}}); if(m.ph>1e3)m.ph-=1e3}
 for(const f of m.feet)if(f.u>=0){f.u+=rate*dt/g.sw; const u=Math.min(1,f.u);
  if(u<.80){const t=((1-u)*g.sw+(want?(1-g.sw)*.5:0))/rate, px=want?(m.vx+(o.tx-m.vx)*.6)*t:m.vx*.3, py=want?(m.vy+(o.ty-m.vy)*.6)*t:m.vy*.3, y1=m.yaw+(want?clamp(m.om*t,-.75,.75):0); let [hx,hy]=home(m,f,m.x+px,m.y+py,y1);
   const q=f.new?1:1-Math.exp(-dt*7); f.new=false; f.to.x+=(hx-f.to.x)*q; f.to.y+=(hy-f.to.y)*q; f.to.z=gz(f.to.x,f.to.y); f.y1=f.yaw+wrap(y1-f.yaw)*1; f.big=sat(f.from.distanceTo(f.to)/(sp.st*.8)+Math.abs(wrap(f.y1-f.y0))*.6)}
  const e=ss(.14,.92,u), hh=sp.h*(.35+.65*f.big)*(u<.55?1-Math.pow(1-u/.55,2):1-Math.pow((u-.55)/.45,2.4));   // up slow, down like a dropped thing
  f.p.lerpVectors(f.from,f.to,e); f.p.z=mix(f.from.z,f.to.z,e)+hh; f.yaw=f.y0+wrap(f.y1-f.y0)*e; f.peel=(.34*Math.sin(PI*Math.min(1,u*1.5))*(1-u)*f.big-.10*ss(.5,.9,u)*(1-ss(.93,1,u)))*(m.f<0?-.6:1);
  if(u>=1){f.u=-1; f.peel=0; const F=sp.f*(.45+.55*f.big); hit(f.p.x,f.p.y,f.r,F,{a:f.yaw}); m.vz-=F*(four?.45:.62); const lx=c*(f.p.x-m.x)+s*(f.p.y-m.y),ly=c*(f.p.y-m.y)-s*(f.p.x-m.x); m.vp+=lx*.030*F; m.vr+=ly*.07*F*(four?.8:1)}}
 // the weight goes over the feet that carry it
 let cz=0,n=0,ox=0,oy=0; const up=[]; for(const f of m.feet)if(f.u<0){cz+=f.p.z; ox+=f.p.x-m.x; oy+=f.p.y-m.y; n++} else up.push(f); n=Math.max(1,n);
 let lat=(-s*ox+c*oy)/n, lon=(c*ox+s*oy)/n; lat*=up.length?(four?.26:.40):.3; lon*=four?.22:(moving?.06:.3); const kk=sp.w*1.15;
 [m.sx,m.vsx]=spring(m.sx,m.vsx,-s*lat+c*lon,kk,.95,dt); [m.sy,m.vsy]=spring(m.sy,m.vsy,c*lat+s*lon,kk,.95,dt);
 let zT=cz/n-(m.o.low||0)-(m.dip=mix(m.dip||0,moving?(four?.115:.045)*(m.feet[0].l1+m.feet[0].l2)*(.4+.6*adv):0,1-Math.exp(-dt*2.5)))-(up.length?.05:.02)*sp.h; for(const f of m.feet)if(f.u<0){const hx=v1.copy(f.h).applyAxisAngle(Zx,m.yaw), ax_=f.p.x-(m.x+m.sx+hx.x), ay=f.p.y-(m.y+m.sy+hx.y), o2=v2.copy(f.a).sub(f.sole).applyAxisAngle(Zx,f.yaw), hor=Math.hypot(ax_+o2.x,ay+o2.y), mx=(f.l1+f.l2)*.97, ver=Math.sqrt(Math.max(.01,mx*mx-hor*hor)); zT=Math.min(zT,f.p.z+o2.z+ver-f.h.z)}
 [m.z,m.vz]=spring(m.z,m.vz,zT+Math.sin(m.t*.9)*.012*m.H*.3,sp.w*1.25,sp.z+.12,dt);
 let lr=0,lp=0; for(const f of up){lr+=Math.sign(f.hm.y)*.030*(four?.7:1.2); lp+=four?-Math.sign(f.hm.x)*.015:0}
 [m.pit,m.vp]=spring(m.pit,m.vp,m.f*.016+o.af*.020+lp,sp.w*.8,.5,dt); [m.roll,m.vr]=spring(m.roll,m.vr,-lr-m.om*m.f*.03-o.al*.014,sp.w*.8,.5,dt)};
// Wheels. It goes where its wheels point and nowhere else: the back axle only follows, the front one steers, the inner wheel more than the outer. Standing still, it can't turn
const roll=(m,dt)=>{const sp=m.sp,W=m.o.wheels,P=W.map(q=>m.o.parts[q.part].pivot), rx=Math.min(...P.map(p=>p[0])), Lw=Math.max(...P.map(p=>p[0]))-rx, gw=2*Math.abs(P[0][1]), top=Math.min(.70,Math.atan(Lw/(gw*1.5)))*(1-.22*Math.min(1,Math.abs(m.f)/sp.v));
 // the push is a place to go to. It drives there nose first, or tail first when the tail is nearer; either way it bends its path with the front wheels and nothing else
 let X=0,Y=0; const q_=m.want; if(q_&&q_.m>.01){const e=wrap(q_.a-m.yaw), ae=Math.abs(e); if(m.gear>0&&ae>1.95)m.gear=-1; else if(m.gear<0&&ae<1.72)m.gear=1; const r=m.gear>0?e:wrap(e+PI), wm=Math.max(1.4,Math.abs(m.f))*Math.tan(top)/Lw; X=-m.gear*clamp(r*2.0/wm,-1,1); Y=m.gear*q_.m*(1-.30*Math.min(1,Math.abs(r)))} else m.gear=Math.abs(m.f)<.2?1:m.gear||1;
 const vT=sp.v*(Y>=0?Y:Y*.72)*(1-.25*Math.abs(X)), brake=Math.sign(vT)!==Math.sign(m.f)&&Math.abs(m.f)>.05; m.st=(m.st||0)+clamp(-X*top-(m.st||0),-3.2*dt,3.2*dt); const ov=m.f; m.f+=(vT-m.f)*(1-Math.exp(-dt/sp.tau*(brake?2.6:1))); if(!Y&&Math.abs(m.f)<.02)m.f=0;
 const tn_=Math.tan(m.st), w=m.f*tn_/Lw; m.om=w; m.yaw+=w*dt; const c=Math.cos(m.yaw),s=Math.sin(m.yaw), side=-rx*w; m.vx=c*m.f-s*side; m.vy=s*m.f+c*side; m.x+=m.vx*dt; m.y+=m.vy*dt; const ac=(m.f-ov)/Math.max(dt,.001);
 m.wr??=W.map(()=>0); m.wz??=W.map(()=>0); m.wt??=W.map(()=>0); m.wa??=W.map(()=>0); let A=0,B=0,sx=0,sy=0; const n=W.length, hs=W.map((q,i)=>{const p=P[i], front=p[0]-rx>Lw*.5, an=front?Math.atan2(Lw*tn_,Lw-p[1]*tn_):0, x=m.x+c*p[0]-s*p[1], y=m.y+s*p[0]+c*p[1], h=gzW(x,y,q.r*.55), lv=(m.f-w*p[1])*Math.cos(an)+w*(p[0]-rx)*Math.sin(an); m.wa[i]=an; m.wr[i]+=lv/q.r*dt; const mv=Math.abs(lv)*dt; m.wt[i]+=mv;
   if(mv>0&&m.wt[i]>q.r*.42){m.wt[i]=0; if(wetAt(x,y)){poke.put(x,y,q.r*.8,q.r*.8,0,-.16*Math.min(1.4,Math.abs(lv)*.6)); for(let j=0;j<4;j++)bit(x+(Math.random()-.5)*q.w,y+(Math.random()-.5)*q.w,.05,-c*lv*.35+(Math.random()-.5)*1.6,-s*lv*.35+(Math.random()-.5)*1.6,.7+1.6*Math.random()*Math.min(1.5,Math.abs(lv)),1,.03+.04*Math.random(),0)} else {mark.put(x,y,q.r*.42,q.w*.60,m.yaw+an,.95,2,Math.random()*20); if(Math.random()<.35)bit(x,y,h+.1,-c*lv*.4+(Math.random()-.5),-s*lv*.4+(Math.random()-.5),.8+Math.random()*.9,.9,.07+.06*Math.random(),1); if(Math.random()<.22)bit(x-c*q.r,y-s*q.r,h+.1,-c*lv*.2,-s*lv*.2,.2,.9,.16+.12*Math.random(),2)}}
   push.put(x,y,q.r*1.05,q.w*.95,m.yaw+an,.9); return [p[0],p[1],h]});
 const mz=hs.reduce((a,h)=>a+h[2],0)/n, mx=hs.reduce((a,h)=>a+h[0],0)/n; for(const h of hs){A+=(h[0]-mx)*(h[2]-mz); sx+=(h[0]-mx)**2; B+=h[1]*(h[2]-mz); sy+=h[1]**2}
 const g0=-Math.atan(A/Math.max(sx,.01)), r0=Math.atan(B/Math.max(sy,.01)), gp=clamp(g0,-.24,.24), gr=clamp(r0,-.18,.18), up=(Math.abs(g0-gp)+Math.abs(r0-gr))*.45; [m.pit,m.vp]=spring(m.pit,m.vp,gp-clamp(ac,-4,4)*.016,sp.w,.30,dt); [m.roll,m.vr]=spring(m.roll,m.vr,gr+w*m.f*.035,sp.w,.30,dt);
 const jig=Math.min(1,Math.abs(m.f))*.012*Math.sin(m.t*31); [m.z,m.vz]=spring(m.z,m.vz,mz+up+jig,sp.w*1.4,.35,dt); hs.forEach((h,i)=>{const zb=m.z-Math.sin(m.pit)*h[0]+Math.sin(m.roll)*h[1]; m.wz[i]+=(clamp(h[2]-zb,-.22,.22)-m.wz[i])*(1-Math.exp(-dt*18))})};
// The bike floats: it pushes the way it points, keeps sliding the way it was going, and leans into the bend
const hover=(m,dt)=>{const o=push_(m,dt,.42); let c,s; const V=Math.hypot(m.vx,m.vy), adv=Math.min(1,V/m.sp.v);
 c=Math.cos(m.yaw); s=Math.sin(m.yaw); const g=Math.max(land(m.x,m.y),land(m.x+m.vx*.35,m.y+m.vy*.35),0); [m.z,m.vz]=spring(m.z,m.vz,g,3.4,.6,dt); [m.pit,m.vp]=spring(m.pit,m.vp,clamp(o.af*.030,-.26,.26),4,.6,dt); [m.roll,m.vr]=spring(m.roll,m.vr,clamp(-m.om*(.10+.16*adv)-o.al*.035,-.62,.62),4.2,.6,dt);
 m.track+=dt; const wv=wetAt(m.x,m.y); push.put(m.x,m.y,2.7,2.2,m.yaw,.62+.10*Math.sin(m.t*9)); if(wv&&m.track>.16/(1+V*.3)){m.track=0; const a=Math.random()*6.28; poke.put(m.x+Math.cos(a)*.7,m.y+Math.sin(a)*.4,.55,.55,0,-.045-.02*V); if(V>1)for(let i=0;i<4;i++)bit(m.x-c*1.2,m.y-s*1.2,.05,-m.vx*.2+(Math.random()-.5)*2,-m.vy*.2+(Math.random()-.5)*2,1+Math.random()*2,1,.03+.04*Math.random(),0)}};
// what stands in the way: it slides along it, and loses the speed that went into it
const bump=(m,dt)=>{if(!m.vx&&!m.vy&&!m.om)return; const x0=m.x,y0=m.y,[x,y]=clear(m,x0,y0),d=Math.hypot(x-x0,y-y0); if(d>1e-4){const k=Math.min(1,(.4+m.sp.v*1.3)*dt/d); m.x+=(x-x0)*k; m.y+=(y-y0)*k; const nx=(x-x0)/d,ny=(y-y0)/d,v=m.vx*nx+m.vy*ny; if(v<0){m.vx-=v*nx; m.vy-=v*ny}} m.tx=m.x; m.ty=m.y};
const poseH=m=>{const z=m.z; m.z+=.07*Math.sin(m.t*1.25)+.03*Math.sin(m.t*2.9); pose(m); m.z=z};
// rain on a machine: every drop that lands on it breaks, and the pieces jump off its upper faces
const tops=m=>{const P=m.mesh.geometry.attributes,o=[],k=+m.o.scale,n=P.position.count; for(let i=0;i<n;i++)if(P.n.getZ(i)>.55&&P.position.getZ(i)*k>m.H*.28)o.push([P.position.getX(i)*k,P.position.getY(i)*k,P.position.getZ(i)*k,Math.round(P.a.getX(i)*32767)]); const S=[]; for(let i=0;i<700&&o.length;i++)S.push(o[Math.random()*o.length|0]); return S};
const pelt=(dt,rain)=>{if(rain<.05)return; const e=U.eye.value; for(const m of list){if(!m.out)continue; const d=Math.hypot(m.x-e.x,m.y-e.y); if(d>62)continue; m.top??=tops(m); if(!m.top.length)continue; m.wetN=(m.wetN||0)+dt*rain*(26+15*m.R*m.R)*.55; while(m.wetN>1){m.wetN--; const q=m.top[Math.random()*m.top.length|0]; v1.set(q[0],q[1],q[2]).applyMatrix4(m.pm[q[3]]||m.pm[0]); const z=.6+.5*Math.random(); for(let i=0;i<3;i++){const a=Math.random()*6.28,r=.3+.7*Math.random(); bit(v1.x,v1.y,v1.z+.02,Math.cos(a)*r+m.vx,Math.sin(a)*r+m.vy,(1.1+1.5*Math.random())*z,.26+.16*Math.random(),(.018+.022*Math.random())*(1+d*.045),0)}}}};
const update=dt=>{pelt(dt,U.rainA.value); for(const m of list){if(!m.out)continue; m.t+=dt; if(m.kind==='hover')hover(m,dt); else if(m.kind==='roll')roll(m,dt); else walk(m,dt); bump(m,dt);
  if(m.boxPart!=null){[m.lag[0],m.vlag[0]]=spring(m.lag[0],m.vlag[0],-m.roll*1.5-m.vr*.10,3.0,.32,dt); [m.lag[1],m.vlag[1]]=spring(m.lag[1],m.vlag[1],-m.pit*.9-m.vp*.12,3.0,.32,dt)}
  for(const f of m.feet){const hi=f.p.z-gz(f.p.x,f.p.y); if(hi<.9)push.put(f.p.x,f.p.y,f.r*1.9,f.r*1.9,0,1.1-hi)}
  if(m.kind==='hover')poseH(m); else pose(m)}
 for(let i=shocks.length-1;i>=0;i--){const s=shocks[i]; s.t+=dt/s.d; if(s.t>1){shocks.splice(i,1); continue} push.put(s.x,s.y,s.r,s.r,0,s.f,1,1-Math.pow(1-s.t,2))}
 [shake.z,shake.v]=spring(shake.z,shake.v,0,17,.28,dt)};
let acc=0; const sims=(dt,rain)=>{fadeT+=dt; if(fadeT>.4){fadeT=0; R.setRenderTarget(mkRT); const ac=R.autoClear; R.autoClear=false; R.render(fade.s,flat); R.autoClear=ac} mark.draw(mkRT); push.draw(lvRT,true);
 for(let i=0;i<rain*26*dt*60/9;i++){const x=DM.x+Math.random()*DM.s,y=DM.y+Math.random()*DM.s; if(wetAt(x,y))poke.put(x,y,.26,.26,0,-.16-.10*Math.random())}
 poke.draw(wA); acc=Math.min(acc+dt,.05); while(acc>=1/60){acc-=1/60; wave.m.uniforms.tex.value=wA.texture; R.setRenderTarget(wB); R.render(wave.s,flat); [wA,wB]=[wB,wA]} U.wav.value=wA.texture; if(pDirty){pb.needsUpdate=true; pDirty=false}};
// ------------------------------------------------ the ring under the one you hold: turn it to turn the machine
const ring=(()=>{const g=new T.BufferGeometry(),P=[],I=[],N=96; for(let i=0;i<=N;i++)P.push(i/N,0,0,i/N,1,0); for(let i=0;i<N;i++){const a=i*2; I.push(a,a+1,a+3,a,a+3,a+2)} g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); g.setIndex(I);
 const un={at:{value:new T.Vector4()},on:{value:0}}, m=add(new T.Mesh(g,shader(`uniform vec4 at;uniform vec3 dm;uniform sampler2D hgt;uniform float on;varying vec2 e;varying float a;void main(){e=position.xy;a=e.x*6.2832;float r=at.z*(.6+.4*on)+(e.y-.5)*(.16+at.z*.055);vec2 p=at.xy+vec2(cos(a+at.w),sin(a+at.w))*r,u=(p-dm.xy)/dm.z;float z=max(texture2D(hgt,u).r,0.)+.30;gl_Position=projectionMatrix*viewMatrix*vec4(p,z,1.);}`,
 LIGHT+`uniform float on;varying vec2 e;varying float a;void main(){float n=tn(vec2(a*3.2,e.y*1.3)),w=.34+.12*(n-.5);float nose=min(a,6.2832-a),k=step(abs(e.y-.5),w*.55)*step(.16,nose);k=max(k,step(nose,.13)*step(abs(e.y-.5),.5*(1.-smoothstep(.0,.13,nose))+.06));if(k<.5||on<.02)discard;gl_FragColor=vec4(mix(${C('#fff6df')},${C('#ffd27a')},step(nose,.13)),.92*on);
 #include <colorspace_fragment>
 }`,un,T.DoubleSide,KEEP)),30); m.visible=false; return {m,un}})();
const L_={list,byId,follow,reg,update,sims,hit,clear,plant,ring,shake,gz,wetAt,wrap,clamp,spring,KEEP,pose,poseH,bit,loads}; return L_;
};
