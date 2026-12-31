// The meadow, live. Nothing here is a picture: swamp, stone, grass, sky and fog are made in the browser from a few
// rules, and painted in flat tones with a dry brush. Only the machines are models.
{
const $=i=>document.getElementById(i), msg=$('msg');
const frame=VVV.mountVvv(document.body,{fit:'short',className:'frame'}).frame; frame.append(...$('scene').childNodes); $('scene').remove();
const say=t=>{msg.textContent=t; msg.classList.remove('gone')};
const start=()=>{
const T=THREE, cv=$('c'), PI=Math.PI;
// ------------------------------------------------ small tools
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length); for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i); return a};
const cols=o=>{const q=new Uint16Array(bytes(o.d).buffer), f=new Float32Array(q.length); for(let i=0;i<q.length;i++){const c=i%o.w; f[i]=o.lo[c]+(o.hi[c]-o.lo[c])*q[i]/65535} return f};
const ids=s=>new Uint16Array(bytes(s).buffer), buf=o=>new T.InterleavedBuffer(cols(o),o.w), at=(b,n,k)=>new T.InterleavedBufferAttribute(b,n,k);
const dice=s=>()=>{s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296};
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>Math.max(0,Math.min(1,x)), ss=(a,b,x)=>{x=sat((x-a)/(b-a)); return x*x*(3-2*x)};
const hsh=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0; n=Math.imul(n^n>>>13,1274126177); return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j); return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)-.5};
const lin=h=>{const c=new T.Color(h); return new T.Vector3(c.r,c.g,c.b)}, C=h=>`vec3(${lin(h).toArray().map(x=>x.toFixed(4))})`;
// ------------------------------------------------ the land: a wide wet meadow. One formula, written twice: here for the machines, and below for the picture
const RP=y=>7*Math.sin(y*.047+.6)+15*Math.sin(y*.0131+1.9)-14.2, CX=2.1,CY=1.8;
const dome=(x,y,open)=>{const X=x/CX,Y=y/CY,I=Math.floor(X),J=Math.floor(Y); let b=0;
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=I+i,d=J+j,h=hsh(a*3+1,d*5+2); if(h<open*.97+.10)continue; const R=(.62+.80*hsh(a+31,d+7))*(1-.30*open), dx=(X-(a+.15+.7*hsh(a+71,d+13)))/R, dy=(Y-(d+.15+.7*hsh(a+5,d+97)))/(R*.86), r=Math.hypot(dx,dy)+vn(x*2.1,y*2.1)*.20; if(r<1)b=Math.max(b,Math.pow(1-r*r,.7)*(.12+.36*R))}
 return b};
const land=(x,y)=>{const d=Math.hypot(x,y), w=1+ss(160,900,d)*1.6;
 const k=Math.min(Math.abs(vn(x*.012+7.3,y*.012+2.1)+vn(x*.031+3.4,y*.031+8.2)*.42+vn(x*.1,y*.1)*.07),Math.abs(x-RP(y)+vn(x*.12+5,y*.12)*3)*.011)/w, pool=ss(-.02,.13,vn(x*.024+40,y*.024+11)+vn(x*.09,y*.09)*.12), k2=k*(1-pool);
 const open=Math.max(1-ss(.010,.040,k),pool*.42), rise=ss(.08,.42,k2), base=mix(-.14,.30+(vn(x*.11,y*.09)+.5)*.5+rise*(1.0+3.0*(vn(x*.02+1,y*.02+4)+.5))+ss(90,700,d)*ss(.06,.36,k2)*(vn(x*.0042+9,y*.0042+3)+.5)*34,ss(-.05,.07,k2-.100+vn(x*.16+2,y*.16)*.15));
 return Math.max(base,d>230?-9:dome(x,y,open)-.06-.05*(vn(x*.7,y*.7)+.5))};
const LANDG=`
float hs_(ivec2 i){uint n=uint(i.x)*374761393u+uint(i.y)*668265263u;n=(n^(n>>13u))*1274126177u;return float(n^(n>>16u))/4294967296.;}
float vn_(float x,float y){vec2 p=vec2(x,y),f=floor(p),u=p-f;u=u*u*(3.-2.*u);ivec2 i=ivec2(f);return mix(mix(hs_(i),hs_(i+ivec2(1,0)),u.x),mix(hs_(i+ivec2(0,1)),hs_(i+ivec2(1,1)),u.x),u.y)-.5;}
float dome_(float x,float y,float open){vec2 q=vec2(x/${CX},y/${CY});ivec2 I=ivec2(floor(q));float b=0.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ivec2 a=I+ivec2(i,j);float h=hs_(ivec2(a.x*3+1,a.y*5+2));if(h<open*.97+.10)continue;float R=(.62+.80*hs_(a+ivec2(31,7)))*(1.-.30*open);vec2 e=(q-vec2(a)-.15-.7*vec2(hs_(a+ivec2(71,13)),hs_(a+ivec2(5,97))))/vec2(R,R*.86);float r=length(e)+vn_(x*2.1,y*2.1)*.20;if(r<1.)b=max(b,pow(1.-r*r,.7)*(.12+.36*R));}
 return b;}
float land_(vec2 p){float x=p.x,y=p.y,d=length(p),w=1.+smoothstep(160.,900.,d)*1.6,rp=7.*sin(y*.047+.6)+15.*sin(y*.0131+1.9)-14.2;
 float k=min(abs(vn_(x*.012+7.3,y*.012+2.1)+vn_(x*.031+3.4,y*.031+8.2)*.42+vn_(x*.1,y*.1)*.07),abs(x-rp+vn_(x*.12+5.,y*.12)*3.)*.011)/w,pool=smoothstep(-.02,.13,vn_(x*.024+40.,y*.024+11.)+vn_(x*.09,y*.09)*.12),k2=k*(1.-pool);
 float open=max(1.-smoothstep(.010,.040,k),pool*.42),rise=smoothstep(.08,.42,k2),base=mix(-.14,.30+(vn_(x*.11,y*.09)+.5)*.5+rise*(1.0+3.0*(vn_(x*.02+1.,y*.02+4.)+.5))+smoothstep(90.,700.,d)*smoothstep(.06,.36,k2)*(vn_(x*.0042+9.,y*.0042+3.)+.5)*34.,smoothstep(-.05,.07,k2-.100+vn_(x*.16+2.,y*.16)*.15));
 return max(base,dome_(x,y,open)-.06-.05*(vn_(x*.7,y*.7)+.5));}`;
// the towers on the horizon: angle, distance, height, half widths
const far_=dice(404), MESA=[[.33,400,140,32,25,[0,'r',.10,'R',.16,'r',.40,'w',.50,'r',.90,'w']],[.60,450,92,52,34,[0,'r',.22,'w',.28,'r',.66,'w',.80,'r']],[.86,600,180,50,40,[0,'w',.18,'r',.24,'w',.46,'r',.60,'w',.88,'r']],
 [-.40,520,160,48,36,[0,'r',.16,'w',.30,'r',.66,'w',.72,'r']],[-.70,420,98,44,30,[0,'R',.14,'r',.36,'w',.48,'r',.86,'w']],[-.13,900,230,46,40,[0,'w',.2,'r',.32,'w',.5,'r',.66,'w']],[-.02,1080,180,60,44,[0,'w',.3,'r',.42,'w',.6,'r',.7,'w']]];
for(let i=0;i<11;i++){const a=1.25+(i+.2+far_()*.6)*(2*PI-2.4)/11, s=.7+far_()*.8; MESA.push([a,400+far_()*480,88*s+20,(26+far_()*18)*s,(22+far_()*14)*s,[[0,'R',.15,'r',.40,'w',.55,'r',.85,'w'],[0,'w',.2,'r',.45,'w',.6,'r'],[0,'r',.3,'w',.36,'r',.7,'w']][i%3]])}
const apron=(x,y)=>{let h=0; for(const [a,d,H,rx] of MESA){const q=Math.hypot(x-Math.sin(a)*d,y-Math.cos(a)*d)/(rx*2.3); if(q<2.4)h=Math.max(h,H*.30*Math.exp(-q*q*1.5)-1)} return h}, landF=(x,y)=>land(x,y)+apron(x,y);
// ------------------------------------------------ paint shared by everything
const NOISE=`
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return normalize(fract((p.xxy+p.yxx)*p.zyx)*2.-1.);}
float pn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a) dot(h3(i+a+50.),f-a)
return mix(mix(mix(G(vec3(0)),G(vec3(1,0,0)),u.x),mix(G(vec3(0,1,0)),G(vec3(1,1,0)),u.x),u.y),mix(mix(G(vec3(0,0,1)),G(vec3(1,0,1)),u.x),mix(G(vec3(0,1,1)),G(vec3(1)),u.x),u.y),u.z);}
float fn(vec3 p){return .5+.69*(pn(p)+.5*pn(p*2.)+.25*pn(p*4.))/1.4;}`;
const OUT=`gl_FragColor=vec4(c,1./gl_FragCoord.w); // the depth rides along: the last pass needs it
#include <colorspace_fragment>`;
// light: the great wall's shade is drawn (a painter's edge), the rest is cast
const LIGHT=`
uniform sampler2D grain,sm,smD;uniform mat4 smM,smDM;uniform float smOn,smDOn,fd,sunk,pk,wallX,wet;uniform vec3 SUN,liC,shC,fgF,fgL;uniform vec2 drift;uniform sampler2D hgt,hM,hF;uniform vec3 dm,eye;uniform sampler2D lamp;uniform float fly;
float lt_=1.;                                                                   // how much of what is being painted stands in the light
float tn(vec2 p){return texture2D(grain,p/32.).r;}
// how high the ground is: a fine sheet that follows you, a middle one, and the whole country
float hAt(vec2 p){vec2 u=(p-dm.xy)/dm.z,e=abs(u-.5)*2.,q=abs(p)/200.;float n=smoothstep(.88,.98,max(e.x,e.y)),m=smoothstep(.78,.96,max(q.x,q.y));float a=n<1.?texture2D(hgt,u).r:0.;if(n<=0.)return a;return mix(a,mix(texture2D(hM,p/400.+.5).r,texture2D(hF,p/3200.+.5).r,m),n);}
vec2 gu(vec2 p){return (p-eye.xy)/256.+.5;}
float mr(float x,float a,float b,float c,float d){return c+(d-c)*clamp((x-a)/(b-a),0.,1.);}
float wall(vec3 p){vec2 g=p.xy-SUN.xy/max(SUN.z,.35)*p.z;return smoothstep(.555,.585,tn(g*vec2(.021,.030)+drift*.22+3.)+(tn(g*vec2(.16,.30))-.5)*.13)*(1.-pk);}   // the shade of a cloud, crossing the meadow
float inmap(sampler2D t,mat4 M,vec3 p,float e){vec4 q=M*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>.999)return 0.;return step(texture2D(t,s.xy).r,s.z-e);}
float thrown(vec3 p){return smOn<.5?0.:inmap(sm,smM,p,.0016);}
float thrownD(vec3 p){return smDOn<.5?0.:inmap(smD,smDM,p,.0012);}
// holes in the cloud: where the sun comes through, sliding with them
float pocket(vec3 p){vec2 g=p.xy-SUN.xy/max(SUN.z,.3)*p.z;return smoothstep(.505,.545,tn(g*vec2(.075,.060)+drift)+(tn(g*vec2(.42,.36)-drift*2.)-.5)*.16);}
float cloudS(vec3 p){return pk<.01?0.:pk*(1.-pocket(p));}
float shade(vec3 p){vec3 j=vec3(tn(p.xy*1.3+p.z)-.5,tn(p.yx*1.3+p.z+9.)-.5,0.);return max(max(max(wall(p),thrown(p+j*.55)),max(thrownD(p+j*.10),cloudS(p))),1.-sunk);}
vec3 tint(vec3 c,float l){return c*mix(shC,liC,l);}
vec3 haze(vec3 c,vec3 p){float d=length(p-cameraPosition),f=1.-exp(-max(d-42./(.4+.6*fd),0.)*fd/640.);f=min(.95,f+smoothstep(70.,0.,p.z)*smoothstep(150.,800.,d)*.36);
 return mix(c,mix(fgF,fgL,smoothstep(90.,0.,p.z)*.8),f*(1.-.38*smoothstep(.45,.9,dot(c,vec3(.33)))));}
vec3 air(vec3 c,vec3 p){vec3 b=c;c=tint(c,lt_);if(fly>.01){vec2 u=(p.xy-dm.xy)/dm.z,q=abs(u-.5);if(max(q.x,q.y)<.495){float g=texture2D(lamp,u).r*fly;g=g*(.75+.5*tn(p.xy*2.3));c+=(b+.05)*vec3(1.30,.76,.17)*g*smoothstep(3.4,.8,p.z-max(texture2D(hgt,u).r,0.));}}return haze(c,p);}
// a firefly: wanders over its own patch, and glows in and out; whole groups come and go
vec3 flyAt(vec4 a,float t,vec2 fw,out float on){vec2 C=eye.xy+fw*17.,o=a.xy*42.,g=o+floor((C-o)/42.+.5)*42.;g+=vec2(sin(t*(.23+.2*a.z)+a.w*40.)+.5*sin(t*.61+a.x*30.),cos(t*(.19+.2*a.w)+a.z*50.)+.5*cos(t*.53+a.y*30.))*1.3;
 float r=fract(a.x*7.31+a.w*3.7),p=.5+.5*sin(t*(.55+.75*r)+a.z*80.),grp=smoothstep(.34,.50,tn(g*.085+vec2(t*.022,-t*.013)+11.));vec2 e=abs(g-C)/21.;on=p*p*p*(3.-2.*p)*grp*smoothstep(1.,.86,max(e.x,e.y))*smoothstep(2.2,4.2,length(g-eye.xy));
 return vec3(g,max(hAt(g),0.)+.35+1.9*a.w*a.w+.25*sin(t*.9+a.y*60.));}`;
const stops=[[[0,'#5a8350'],[.22,'#7ea654'],[.42,'#a4bf5c'],[.60,'#c6cd6a'],[.78,'#e2dc80'],[1,'#f5efa6']],
 [[0,'#1f2546'],[.25,'#2a3a55'],[.5,'#38505c'],[.72,'#4b6660'],[1,'#6b8068']]];
const rp=new Uint8Array(256*2*4);
stops.forEach((s,y)=>{for(let x=0;x<256;x++){const t=x/255; let i=0; while(i<s.length-2&&t>s[i+1][0])i++; const k=Math.min(1,(t-s[i][0])/(s[i+1][0]-s[i][0])), c=new T.Color(s[i][1]).lerp(new T.Color(s[i+1][1]),k).convertLinearToSRGB(); rp.set([c.r*255,c.g*255,c.b*255,255],(y*256+x)*4)}});
const ramp=new T.DataTexture(rp,256,2,T.RGBAFormat); ramp.colorSpace=T.SRGBColorSpace; ramp.minFilter=ramp.magFilter=T.LinearFilter; ramp.needsUpdate=true;
// a field is a few big flat values; the blades only carry them
const FIELD=`uniform sampler2D ramp;
float tone(vec2 g){float x=.62+(tn(g*vec2(.10,.13))-.5)*2.3+(tn(g*vec2(.36,.44)+7.)-.5)*1.0,y=.22;y+=smoothstep(.24,.32,x)*.20;y+=smoothstep(.44,.50,x)*.15;y+=smoothstep(.62,.68,x)*.14;y+=smoothstep(.80,.86,x)*.14;return y;}
vec3 grass(float t,float s){t=clamp(t,0.,1.)*.996+.002;return mix(texture2D(ramp,vec2(t,.25)).rgb,texture2D(ramp,vec2(t,.75)).rgb,s);}`;
const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1); white.needsUpdate=true;
const c3=()=>({value:new T.Vector3()}), f1=(x=0)=>({value:x}); const SUN=new T.Vector3(-.56,-.5,.66).normalize();
const DM={x:-48,y:-20,s:96}; // the ground that remembers: a window that follows you
const U={rainA:f1(),zap:{value:new T.Vector4(0,1,0,0)},zapB:f1(),fly:f1(),lamp:{value:null},SUN:{value:SUN},liC:{value:new T.Vector3(1,1,1)},shC:{value:new T.Vector3(1,1,1)},fgF:c3(),fgL:c3(),fd:f1(1),sunk:f1(1),pk:f1(),wallX:f1(),wet:f1(),drift:{value:new T.Vector2()},smD:{value:white},smDM:{value:new T.Matrix4()},smDOn:f1(),mk:{value:white},lv:{value:white},hgt:{value:white},hM:{value:white},hF:{value:white},dm:{value:new T.Vector3(DM.x,DM.y,DM.s)},fw:{value:new T.Vector2(0,1)},wav:{value:white},time:{value:0},wind:{value:1},size:{value:1},gust:{value:null},ramp:{value:ramp},grain:{value:null},sm:{value:white},smM:{value:new T.Matrix4()},smOn:{value:0},eye:{value:new T.Vector3()}};
const shader=(vs,fs,un={},side=T.DoubleSide,more={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...un},side,...more});
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}), S=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.3,5200);
const add=(m,o=0)=>{m.frustumCulled=false; m.renderOrder=o; S.add(m); return m};
const tri=new T.BufferGeometry(); tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const pass=(fs,un={})=>{const m=new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs,uniforms:{...U,px:{value:new T.Vector2()},tex:{value:null},...un},depthTest:false,depthWrite:false}), q=new T.Mesh(tri,m), s=new T.Scene(); q.frustumCulled=false; s.add(q); return {m,s}};
const flat=new T.Camera();
const gustRT=new T.WebGLRenderTarget(256,128,{type:T.HalfFloatType,depthBuffer:false}); U.gust.value=gustRT.texture;
const gustP=pass(NOISE+'uniform float time;uniform vec3 eye;void main(){vec2 w=eye.xy+(v-.5)*256.;vec3 p=vec3(w.x*.16-time*.22,w.y*.10,time*.30);gl_FragColor=vec4(.5+.69*(pn(p)+.5*pn(p*2.)+.25*pn(p*4.))/1.4,0.,0.,1.);}');
const grainRT=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4});
{const g=pass(NOISE+'void main(){gl_FragColor=vec4(fn(vec3(v*32.,3.)));}'); R.setRenderTarget(grainRT); R.render(g.s,flat); U.grain.value=grainRT.texture}
// the three sheets of height
const landP=pass(LANDG+'uniform vec3 at;void main(){gl_FragColor=vec4(land_(at.xy+v*at.z),0.,0.,1.);}',{at:{value:new T.Vector3()}});
{const r=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,type:T.HalfFloatType}); landP.m.uniforms.at.value.set(-200,-200,400); R.setRenderTarget(r); R.render(landP.s,flat); U.hM.value=r.texture;
 const n=560, a=new Uint16Array(n*n); for(let j=0;j<n;j++)for(let i=0;i<n;i++)a[j*n+i]=T.DataUtils.toHalfFloat(landF((i+.5)/n*3200-1600,(j+.5)/n*3200-1600)); const t=new T.DataTexture(a,n,n,T.RedFormat,T.HalfFloatType); t.minFilter=t.magFilter=T.LinearFilter; t.needsUpdate=true; U.hF.value=t}
// ------------------------------------------------ rock: a drum cut by planes, laid down in layers, chipped at the corners
const bandRows=[], rocks=[], VS={p:[],n:[],q:[],b:[],i:[],s:[]}, BG={p:[],n:[],q:[],b:[],i:[],s:[]};
const eyes=[[0,0,4],[130,0,4],[-130,0,4],[0,130,4],[0,-130,4],[0,0,40],[0,0,-40]], faces=(D,t)=>{const P=k=>[D.p[t[k]*3],D.p[t[k]*3+1],D.p[t[k]*3+2]],a=P(0),b=P(1),c=P(2),u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1; return eyes.some(e=>{const w=e.map((x,i)=>x-a[i]); return(n[0]*w[0]+n[1]*w[1]+n[2]*w[2])/l>-.06*Math.hypot(...w)})};
const rock=o=>{if(!o.big){let m=1e9; for(let k=0;k<12;k++)m=Math.min(m,land(o.x+Math.cos(k*.524)*o.rx*1.1,o.y+Math.sin(k*.524)*o.ry*1.1)); o.z=Math.max(m,-.9)-.35} const r=dice(o.seed), K=o.k||8, L=o.l||5, nt=Math.round((o.nt||96)*(o.big?.9:.82)), nz=Math.round((o.nz||72)*(o.big?.9:.82)), planes=[], cuts=[], chips=[], ed=o.edge??.10;
 for(let i=0;i<K;i++)planes.push({a:(i+.15+r()*.7)/K*2*PI,d:.84+r()*.2,t:(r()-.5)*.14,o:Array.from({length:L},()=>(r()-.5)*2*ed)});
 for(let i=1;i<L;i++)cuts.push((i+(r()-.5)*.7)/L);
 for(let i=0;i<(o.c??14);i++)chips.push({a:r()*2*PI,z:r()*1.05,n:(r()<.7?1:-1)*(.5+r()*1.6)*(o.h/(o.rx+o.ry))*.6,d:.78+r()*.2,m:(o.hard?.10:.05)+r()*(o.hard?.24:.17)});
 for(let i=0;i<5;i++)chips.push({a:r()*2*PI,z:.93+r()*.05,n:(1+r()*2)*(o.h/(o.rx+o.ry))*.5,d:.74+r()*.2,m:.25});
 const sl=o.sl??(o.big?0:.75), cut=[]; for(let i=0,A=r()*2*PI;i<(sl?3:0);i++)cut.push({a:A+(i?1.7+r()*1.6:0)*i,z:mix(1.02,.62,sl)+(i?.12*r()+.10:0),n:mix(.25,.9,r())*(i?1.5:.8)});
 const sm=(a,b,k)=>{const h=sat(.5+.5*(b-a)/k); return mix(b,a,h)-k*h*(1-h)}, ks=(o.hard?.42:1)*Math.max(.012,1.6*Math.max(((o.a?o.a[1]-o.a[0]:2*PI))/nt,1/nz));
 const [a0,a1]=o.a||[0,2*PI], cr=Math.cos(o.rot||0), sr=Math.sin(o.rot||0), top=o.top??.8, foot=o.foot??.12, lx=o.lean?.[0]||0, ly=o.lean?.[1]||0, dip=(r()-.5)*.05, ta=o.seed*2.4, tk=o.hard?.10+.14*r():o.big?.03:o.h>30?.10:o.h>12?.16+.2*r():.35+.45*r(), tx=Math.cos(ta)*tk, ty_=-Math.abs(Math.sin(ta))*tk*.4;
 const P=[], NT=nt+1, NZ=nz+3;
 for(let j=0;j<NZ;j++)for(let i=0;i<NT;i++){const z=Math.min(1,j/nz), th=a0+(a1-a0)*i/nt, zz=z+dip*Math.cos(th); let li=0; while(li<L-1&&zz>cuts[li])li++; const f=li?ss(0,Math.max(.012,2.4/nz),zz-cuts[li-1]):1; let b=9;
  for(const p of planes){const c=Math.cos(th-p.a); if(c<.08)continue; const of=li?mix(p.o[li-1],p.o[li],f):p.o[0]; b=sm(b,(p.d+of+p.t*(z-.5))/c,ks)}
  b=Math.min(b,1.25); const b0=b; for(const q of chips){const c=Math.cos(th-q.a); if(c<.1)continue; const v=(q.d-q.n*(z-q.z)*.9)/c; b=sm(b,Math.max(v,b0*(1-q.m)),ks)}
  for(const q of cut){const c=Math.cos(th-q.a),v=(q.z-z)/q.n; b=c>.02?sm(b,Math.max(.02,.55+v)/c,ks*2):b}
  b*=mix(1,top,z)+foot*Math.pow(1-z,5); if(j>nz)b*=j===nz+1?.55:0;
  const X=Math.cos(th)*b*o.rx, Y=Math.sin(th)*b*o.ry; P.push([o.x+cr*X-sr*Y+lx*z,o.y+sr*X+cr*Y+ly*z,o.z+z*o.h+(j>nz?(j-nz)*.012*o.h*(vn(X*.3,Y*.3)+.6):0)])}
 const D=o.big?BG:VS, base=D.p.length/3, G=(i,j)=>P[Math.max(0,Math.min(NZ-1,j))*NT+(o.a?Math.max(0,Math.min(nt,i)):(i+nt)%nt)];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], cell=Math.max((o.rx+o.ry)/2*(a1-a0)/nt,o.h/nz);
 const E=new Float32Array(NZ*NT), Nn=[]; for(let j=0;j<NZ;j++)for(let i=0;i<NT;i++){const p=G(i,j),u=sub(G(i+1,j),G(i-1,j)),v=sub(G(i,j+1),G(i,j-1)); let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n); n=l<1e-7||j>nz?[0,0,1]:n.map(x=>x/l);
  const q=[G(i+2,j),G(i-2,j),G(i,j+2),G(i,j-2)]; let e=0; for(const g of q){const d=sub(g,p); e+=(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/(Math.hypot(...d)+1e-6)} E[j*NT+i]=e/4; Nn.push(n)}
 for(let k=0;k<3;k++){const F=E.slice(); for(let j=1;j<NZ-1;j++)for(let i=0;i<NT;i++){const w=d=>o.a?Math.max(0,Math.min(nt,i+d)):(i+d+nt)%nt; E[j*NT+i]=(F[j*NT+i]*2+F[j*NT+w(1)]+F[j*NT+w(-1)]+F[(j+1)*NT+i]+F[(j-1)*NT+i])/6}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NT;i++){const p=G(i,j), n=Nn[j*NT+i], e=j>=nz-1?-.4:E[j*NT+i]*1.25;
  D.p.push(...p); D.n.push(...n); D.q.push((a0+(a1-a0)*i/nt)*(o.rx+o.ry)/2,p[2]-o.z,e,(p[2]-o.z+(p[0]-o.x)*tx+(p[1]-o.y)*ty_)/o.h); D.b.push((bandRows.length+.5)/128,o.sc||1,o.lit??0,o.warm||0)}
 for(let j=0;j<NZ-1;j++)for(let i=0;i<nt;i++){const a=base+j*NT+i; for(const t of [[a,a+1,a+NT+1],[a,a+NT+1,a+NT]]){D.i.push(...t); if(!o.big||faces(D,t))D.s.push(...t)}}
 bandRows.push(o.bands); rocks.push(o); return o};
// a few boulders in the meadow, far enough apart for the widest machine
{const r=dice(61), B=[[0,'r',.55,'r'],[0,'R',.35,'w',.66,'r'],[0,'w',.30,'r'],[0,'r',.72,'w']]; for(let t=0;t<900&&rocks.length<30;t++){const a=r()*2*PI,d=17+Math.pow(r(),.75)*135,x=Math.sin(a)*d,y=Math.cos(a)*d,w=.8+r()*r()*2.6; if(land(x,y)<.12||rocks.some(o=>Math.hypot(o.x-x,o.y-y)<21)||Math.abs(Math.atan2(x,y))<.16&&d<60)continue; rock({x,y,h:w*(.75+r()*1.1),rx:w,ry:w*.85,k:6,top:.64,seed:200+t,nt:62,nz:38,l:3,c:9,sc:.7,edge:.12,rot:r()*6,warm:.4,bands:B[t%4]})}}
// and the towers, on the horizon all the way round, with their fallen pieces
MESA.forEach(([a,d,h,rx,ry,bands],i)=>{const r=dice(700+i), n=d<460?1:.7, side=r()<.5?-1:1, put=(da,dd,H,RX,RY,o={})=>{const A=a+da*rx/d,D=d+dd*ry,x=Math.sin(A)*D,y=Math.cos(A)*D,z=landF(x,y)-9; rock({x,y,z,h:H+9,rx:RX,ry:RY,k:5+(r()*2|0),l:6,c:26,top:.80+.16*r(),foot:.10,seed:300+i*9+(da*7|0),rot:-A+(r()-.5)*1.1,nt:Math.round(190*n),nz:Math.round(130*n),sc:d<460?5:7,edge:.085,sl:.34+.3*r(),big:1,hard:1,lean:[(r()-.5)*H*.16,0],warm:.5,bands,...o})};
 put(0,0,h,rx,ry); put(side*1.15,-.35,h*(.50+.22*r()),rx*.62,ry*.75); put(-side*1.05,.25,h*(.28+.22*r()),rx*.70,ry*.8,{nt:Math.round(130*n),nz:Math.round(80*n)});
 if(d<640){put(side*.5,-1.5,h*.17,rx*.30,ry*.36,{nt:70,nz:44,sl:.7,sc:3}); put(-side*.7,-1.35,h*.12,rx*.36,ry*.30,{nt:70,nz:44,sl:.8,sc:3}); put(side*1.9,-1.0,h*.22,rx*.26,ry*.3,{nt:70,nz:50,sl:.6,sc:3})}});
const bw=1024, bd=new Uint8Array(bw*128*4);
bandRows.forEach((b,y)=>{for(let x=0;x<bw;x++){const t=x/bw; let c='r'; for(let i=0;i<b.length;i+=2)if(t>=b[i])c=b[i+1]; bd.set([c==='w'?0:255,c==='R'?255:0,0,255],(y*bw+x)*4)}});
const nRows=bandRows.length; if(nRows>128)console.warn('band rows',nRows);
const bandT=new T.DataTexture(bd,bw,128,T.RGBAFormat); bandT.magFilter=bandT.minFilter=T.LinearFilter; bandT.needsUpdate=true;
const RF=LIGHT+FIELD+`uniform sampler2D band;varying vec3 p,N;varying vec4 q,b;
void main(){vec3 m=normalize(N);float sc=b.y;vec2 g=q.xy/sc+vec2(b.x*611.,0.);                         // the brush grows with the rock
 float n1=tn(g*vec2(.55,.8)),n2=tn(g*vec2(1.7,2.3)+5.),dry=tn(g*vec2(5.,1.1)+3.),str=tn(vec2(g.x*3.1,g.y*.24)+11.);
 float hz=q.w+(n1-.5)*.030+(n2-.5)*.012+(q.x/sc)*.0011; vec4 B=texture2D(band,vec2(hz,b.x)),Bu=texture2D(band,vec2(hz+.011,b.x)); float red=smoothstep(.4,.6,B.r),deep=B.g;
 float k=dot(m,SUN)+(n1-.5)*.34+(n2-.5)*.14, s=b.z<-.5?1.:shade(p+m*.25), li=smoothstep(.10,.15,k)*(1.-s); lt_=li; vec3 vw=normalize(cameraPosition-p); float fr=1.-max(dot(m,vw),0.);
 float a=dot(m,normalize(vec3(.62,-.55,.56)))+(n1-.5)*.5+(dry-.5)*.12;
 vec3 wl=mix(${C('#dccbe0')},${C('#fbf6f1')},smoothstep(.36,.42,k)), rl=mix(${C('#d64a5f')},${C('#ef6f6f')},smoothstep(.34,.40,k)); rl=mix(rl,${C('#f6a88c')},b.w*.75*smoothstep(.56,.64,k+(n2-.5)*.3)); wl=mix(wl,${C('#ffe9dc')},b.w*.3);
 vec3 ws=mix(${C('#5c4c78')},${C('#7c698e')},smoothstep(.02,.09,a)); ws=mix(ws,${C('#9c86a6')},smoothstep(.44,.51,a)); ws=mix(ws,${C('#bda3b8')},smoothstep(.74,.80,a)*.8);
 vec3 rs=mix(${C('#4a2149')},${C('#772c54')},smoothstep(.04,.11,a)); rs=mix(rs,${C('#9c345a')},smoothstep(.46,.53,a)); rs=mix(rs,${C('#bb4162')},smoothstep(.80,.86,a)*.8);
 rs=mix(rs,rs*vec3(.52,.48,.72),deep*.75); rl=mix(rl,rl*vec3(.78,.62,.78),deep*.6);
 // dry vertical drags on the pale stone, broad slanting ones on the red
 float up=1.-abs(m.z); ws=mix(ws,ws*vec3(.74,.70,.84),smoothstep(.60,.66,str)*up*.8); ws=mix(ws,${C('#c9b3c8')},smoothstep(.36,.31,str)*up*.45); wl=mix(wl,${C('#e4cfd6')},smoothstep(.60,.65,str)*up*.8);
 float sl=tn(vec2(g.x*.9+g.y*.9,g.y*2.6-g.x*.8)+21.); rs=mix(rs,rs*vec3(1.22,1.16,1.12),smoothstep(.62,.68,sl)*.40); rs=mix(rs,rs*vec3(.72,.66,.84),smoothstep(.34,.28,sl)*.45); rl=mix(rl,rl*vec3(1.05,1.22,1.18),smoothstep(.62,.68,sl)*.45);
 vec3 c=mix(mix(ws,rs,red),mix(wl,rl,red),li);
 // the seam between two layers, and the hollow under a ledge: dark, broken, never a line all the way
 float seam=smoothstep(.25,.6,abs(B.r-Bu.r))*smoothstep(.47,.54,tn(g*vec2(.8,.3)+31.)); float hol=smoothstep(.10,.24,q.z+(n2-.5)*.16);
 c=mix(c,mix(${C('#3a2350')},${C('#7a4a78')},li),max(seam*.85,hol*.9));
 // edges catch the light in short strokes
 float ed=smoothstep(-.10,-.19,q.z+(n2-.5)*.14)*smoothstep(.40,.50,tn(g*vec2(.7,.6)+41.)); c=mix(c,mix(mix(${C('#b9a2c4')},${C('#cf6f86')},red),${C('#fff7ec')},li),ed*mix(.55,.8,li));
 // light thrown up by the grass, dusk gathering at the foot
 float ft=smoothstep(8.*sqrt(sc),0.,q.y+(n1-.5)*4.); c=mix(c,mix(c*vec3(.50,.48,.78),c*vec3(1.,1.04,.80),li),ft*.8);
 // wet stone: water running down it carries the sky
 float run=smoothstep(.56,.66,tn(vec2(g.x*2.6,g.y*.35+drift.y*40.)+51.)+m.z*.22+fr*.10); {float mg=smoothstep(.62,.80,m.z+(n1-.5)*.5);if(sc>2.)mg=max(mg,smoothstep(.34,.20,q.w+(n1-.5)*.62+(n2-.5)*.14)*smoothstep(-.25,.10,m.z+(n2-.5)*.5+.12));c=mix(c,grass(.42+k*.42+(str-.5)*.35,1.-li),mg);}
  c=air(c,p); c=mix(c,mix(fgL,vec3(1.),.35)*.95,wet*run*(.16+.44*fr)*smoothstep(160.,30.,length(p)));
 ${OUT}}`;
const rockMesh=D=>{const g=new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(new Uint32Array(D.s),1)); g.setAttribute('position',new T.BufferAttribute(new Float32Array(D.p),3)); g.setAttribute('n',new T.BufferAttribute(new Float32Array(D.n),3)); g.setAttribute('q',new T.BufferAttribute(new Float32Array(D.q),4)); g.setAttribute('b',new T.BufferAttribute(new Float32Array(D.b),4));
 return new T.Mesh(g,shader(`attribute vec3 n;attribute vec4 q,b;varying vec3 p,N;varying vec4 _q,_b;void main(){p=position;N=n;_q=q;_b=b;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,RF.replace('varying vec4 q,b;','varying vec4 _q,_b;').replace('void main(){vec3 m','void main(){vec4 q=_q,b=_b;vec3 m'),{band:{value:bandT}}))};
const small=add(rockMesh(VS),1), big=add(rockMesh(BG),2);
// ------------------------------------------------ ground
// one sheet of ground, always under you: fine at your feet, twice as coarse each ring out, to the horizon
const NG=112, sheetG=(()=>{const P=[],I=[]; for(let l=0;l<8;l++){const b=P.length/3,h=NG/2,s=.28*2**l,q=NG/4-1; for(let j=-h;j<=h;j++)for(let i=-h;i<=h;i++)P.push(i,j,s); for(let j=-h;j<h;j++)for(let i=-h;i<h;i++){if(l&&i>=-q&&i<q&&j>=-q&&j<q)continue; const a=b+(j+h)*(NG+1)+i+h; I.push(a,a+1,a+NG+2,a,a+NG+2,a+NG+1)}} const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); g.setIndex(new T.BufferAttribute(new Uint32Array(I),1)); return g})();
const SHEET=`vec2 spot(){float s=position.z;vec2 w=floor(eye.xy/(2.*s)+.5)*2.*s+position.xy*s,r=abs(w-eye.xy)/(s*${NG/2}.);return w-mod(position.xy,2.)*s*smoothstep(.70,.88,max(r.x,r.y));}`;
const ground=add(new T.Mesh(sheetG,shader(LIGHT+SHEET+`varying vec3 p;varying vec2 S;void main(){vec2 w=spot();float e=max(.25,position.z*.5);p=vec3(w,hAt(w));S=vec2(hAt(w+vec2(e,0.))-hAt(w-vec2(e,0.)),hAt(w+vec2(0.,e))-hAt(w-vec2(0.,e)))/(2.*e);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,LIGHT+FIELD+`uniform sampler2D mk;varying vec3 p;varying vec2 S;
 void main(){float s=shade(p),d=length(p.xy-eye.xy),n=tn(p.xy*vec2(.7,1.9));lt_=1.-s;float st=tn(vec2(p.x*.5+p.y*.25,p.y*2.6)+3.); float z=d<70.?hAt(p.xy):p.z;float t=tone(p.xy)+(tn(vec2(p.x*.030+p.y*.012,p.y*.16-p.x*.05)+13.)-.5)*.55*smoothstep(40.,160.,d)+dot(vec2(-S.x,-S.y),SUN.xy)*.55+(st-.5)*.22;
  vec3 c=grass(t-.05,s);
  float bank=z+(tn(p.xy*vec2(1.6,1.6))-.5)*.05; vec3 sand=mix(mix(${C('#e9dfe0')},${C('#fbf5ea')},step(.5,n)),mix(${C('#5d5479')},${C('#7a6c8e')},step(.5,n)),s); sand=mix(sand,mix(${C('#e2a7a4')},${C('#6b4468')},s),smoothstep(.60,.64,tn(p.xy*vec2(1.6,3.1)+17.))*.35);
  float flank=smoothstep(.36,.05,z)*smoothstep(-.05,.02,z); c=mix(c,grass(t-.40+(st-.5)*.4,max(s,.62)),flank*.92); {vec2 du=(p.xy-dm.xy)/dm.z;if(du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.){vec4 k=texture2D(mk,du);float e=k.a+(st-.5)*.35;c=mix(c,grass(t-.34,s),smoothstep(.22,.34,e)*.9);c=mix(c,mix(${C('#8a6a5a')},${C('#3d3350')},s),smoothstep(.60,.70,k.r+(n-.5)*.3)*.75);}} c=mix(sand,c,smoothstep(.015,.040,bank)); c=mix(c,c*mix(vec3(.60,.72,.78),vec3(.55),s),smoothstep(.0,-.06,z)*.5);
  c=air(c,p);${OUT}}`)),3);
// ------------------------------------------------ grass, the same field standing up: three rings that travel with you, every blade always in its own place
// ------------------------------------------------ the rule of the rain. No drop is ever listed: every patch of ground knows, from the time alone,
// where its next drop lands and how long ago the last one did. The splash reads it, and so does the grass under it
const DROP=`uniform float rainA;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 dropAt(vec2 c,float cs,float t){vec3 k=h3(vec3(c,cs*9.));float T=.50+.75*k.x,s=t/T+k.y*7.,i=floor(s);vec3 m=h3(vec3(c+.5,mod(i,977.)+cs*31.));return vec4((c+.33+.34*m.xy)*cs,m.z>rainA?9.:(s-i)*T,m.z);}`;
const GV=LIGHT+FIELD+DROP+`attribute vec4 v;attribute vec3 ro,rot,scl;attribute vec4 a;uniform sampler2D gust,mk,lv;uniform float SZ,near_;uniform vec2 fw;uniform float time,wind,size;varying vec4 q;varying vec3 w,P;varying vec2 loc;
void main(){vec2 C=eye.xy+fw*SZ*.40,xy=ro.xy+floor((C-ro.xy)/SZ+.5)*SZ,ed=abs(xy-C)/(SZ*.5);float hz=hAt(xy),d=length(xy-eye.xy);vec3 root=vec3(xy,hz-.03);
 float big=smoothstep(1.,.84,max(ed.x,ed.y))*smoothstep(near_*.6,near_,d)*step(.05,hz)*mix(.50,1.,smoothstep(.03,.45,hz))*smoothstep(.30,.36,tn(xy*vec2(.31,.27)+9.)+a.y*.12)*(.24+.0115*min(d,95.));if(big<.01||hz>40.){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float g=texture2D(gust,gu(xy)).r;
 float lean=mr(g,.3,.7,0.,2.)*.19*wind+sin(time*3.4+a.x)*.035*min(wind,1.6),up=max(v.w,0.),rx=rot.x,ry=rot.y+lean*(.55+.75*up)+sin(time*(4.5+a.y*3.)+a.x*3.+v.x*2.)*.028*up*wind;
 float rz=-atan(root.x-eye.x,root.y-eye.y)+rot.z; vec3 p=v.xyz*scl*big; p.xz*=vec2(mix(1.,size,.35),size);
 float s=sin(rx),c=cos(rx);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);s=sin(ry);c=cos(ry);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);s=sin(rz);c=cos(rz);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
 vec2 du=(root.xy-dm.xy)/dm.z;vec4 mk_=vec4(0.),lv_=vec4(0.);if(du.x>0.&&du.x<1.&&du.y>0.&&du.y<1.){mk_=texture2D(mk,du);lv_=texture2D(lv,du);}
 float z0=max(p.z,0.),fl=clamp(mk_.a,0.,1.);p.xy+=mk_.gb*z0*1.15*(.7+.6*a.y);p.z=mix(p.z,z0*.10+.01,fl*.92);                 // trodden: pressed flat, combed outward
 float pu=min(1.4,length(lv_.xy));p.xy+=lv_.xy*z0*.95;p.z*=1.-.42*min(1.,pu)*step(0.,p.z);                                      // and what is passing now pushes it aside
 if(rainA>.01){p.z*=1.-.09*rainA*step(0.,p.z);p.xy+=vec2(sin(time*13.+a.x*21.+v.x*5.),cos(time*11.3+a.x*17.+v.x*4.))*.011*up*rainA*big;                    // wet and heavy, trembling under the small drops
  if(d<46.){vec2 W=root.xy+p.xy;vec4 D=dropAt(floor(W),1.,time);vec2 o=W-D.xy;float k=smoothstep(.37,.03,length(o))*rainA,sp=exp(-D.z*4.6)*cos(D.z*19.)*smoothstep(0.,.03,D.z);    // a big one lands: the blades go down with it and spring back
   p.z-=k*sp*z0*.80;p.xy+=o/(length(o)+.05)*k*sp*(z0*.70+.02);}}
 q=vec4(tone(root.xy)+(a.y-.5)*.16-step(.94,a.y)*.14-smoothstep(.34,.04,root.z)*.40-fl*.30,max(shade(root),smoothstep(.30,.03,root.z)*.55),d,up); w=vec3(mr(g,.48,.68,0.,1.),a.y,0.); loc=vec2(v.x,v.z); P=root+p; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
const GF=LIGHT+FIELD+`varying vec4 q;varying vec3 w,P;varying vec2 loc;void main(){float up=q.w,t=q.x+w.x*up*.15+up*.20-.06;lt_=1.-q.y;float bk=smoothstep(.15,.95,dot(normalize(P-cameraPosition),SUN));t+=up*bk*.34*lt_;t+=wet*up*.10*smoothstep(.55,.7,w.y);t+=(tn(vec2(loc.x*17.+w.y*93.,loc.y*1.6+w.y*227.))-.5)*.2;vec3 c=air(grass(t,q.y),P);${OUT}}`;

const tufts=new T.Group(); {const r=dice(9), lite=window.TUFTS.map((o,i)=>[o.v.n,i]).sort((a,b)=>a[0]-b[0]).slice(0,7).map(a=>a[1]);
 for(const [SZ,n,near,set,z] of [[22,4000,0,[...window.TUFTS.keys()],1.0],[54,6400,5,lite,.8],[150,6800,19,lite.slice(0,4),.8]]){const gm=shader(GV,GF,{SZ:{value:SZ},near_:{value:Math.max(near,.01)}}); set.forEach(k=>{const o=window.TUFTS[k], N=Math.round(n/set.length), F=new Float32Array(N*13); for(let i=0;i<N;i++){const s=.75+r()*.55; F.set([r()*SZ,r()*SZ,0,mix(-.25,.05,r()),mix(-.16,.16,r()),mix(-.45,.45,r()),s*1.35,s*1.2,s*z,r()*6.28,r(),0,0],i*13)}
  const g=new T.InstancedBufferGeometry(), b=buf(o.v), i=new T.InstancedInterleavedBuffer(F,13); g.setIndex(new T.BufferAttribute(ids(o.f),1)); g.setAttribute('position',at(b,3,0)); g.setAttribute('v',at(b,4,0)); g.setAttribute('ro',at(i,3,0)); g.setAttribute('rot',at(i,3,3)); g.setAttribute('scl',at(i,3,6)); g.setAttribute('a',at(i,4,9)); g.instanceCount=N; const m=new T.Mesh(g,gm); m.frustumCulled=false; tufts.add(m)})}
 // flowers in drifts: white ones, and violet along the wet ground
 const N=2600,F=new Float32Array(N*4).map(()=>r()), g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('a',new T.InstancedBufferAttribute(F,4)); g.instanceCount=N;
 const m=new T.Mesh(g,shader(LIGHT+`attribute vec4 a;uniform sampler2D gust;uniform float time,wind;uniform vec2 fw;varying vec2 e;varying vec4 K;varying vec3 P;varying float s;void main(){e=position.xy;K=a;vec2 C=eye.xy+fw*26.,o=a.xy*64.,xy=o+floor((C-o)/64.+.5)*64.,ed=abs(xy-C)/32.;float h=hAt(xy),d=length(xy-eye.xy),v=smoothstep(.57,.61,tn(xy*vec2(.10,.16)+21.)),w=smoothstep(.60,.64,tn(xy*vec2(.13,.10)+3.));K.w=step(w,v);float sz=max(v*step(.12,h)*step(h,1.1),w*step(.3,h))*smoothstep(1.,.85,max(ed.x,ed.y))*(.045+.035*a.z)*(1.+d*.035);
  P=vec3(xy,h+.30+.22*a.z+.006*d);float g=texture2D(gust,gu(xy)).r;P.x+=(g-.4)*.4*wind+sin(time*2.7+a.z*40.)*.03*wind;s=shade(P);vec4 c=viewMatrix*vec4(P,1.);c.xy+=e*sz*vec2(1.25,.8);gl_Position=projectionMatrix*c;if(sz<.004)gl_Position=vec4(0.,0.,-9.,1.);}`,
  LIGHT+`varying vec2 e;varying vec4 K;varying vec3 P;varying float s;void main(){lt_=1.-s;if(length(e)+(tn(e*1.6+K.z*60.)-.5)*1.1>.86)discard;vec3 c=mix(mix(${C('#fff8ee')},${C('#d9cfe8')},step(e.y,-.15)),mix(${C('#8a6cf0')},${C('#5a46c4')},step(e.y,-.05)),K.w);c=air(mix(c,c*vec3(.56,.60,.86),s),P);${OUT}}`)); m.frustumCulled=false; tufts.add(m); S.add(tufts)}
// ------------------------------------------------ bushes: round masses of leaf dabs, in three tones
let bushM; {const r=dice(77), F=[], bush=(x,y,z,s)=>{const n=Math.round(26+s*13); for(let i=0;i<n;i++){const a=r()*2*PI, e=Math.asin(r()*1.15-.15), q=.72+r()*.3, k=[Math.cos(a)*Math.cos(e),Math.sin(a)*Math.cos(e),Math.sin(e)]; F.push(x+k[0]*s*1.15*q,y+k[1]*s*q,z+s*.35+k[2]*s*.72*q,s*(.34+r()*.26),...k,r())}}, clump=(x,y,s,n)=>{for(let i=0;i<n;i++){const X=x+(r()-.5)*s*3.4,Y=y+(r()-.5)*s*2.4,h=land(X,Y); if(h>.42)bush(X,Y,h-.1,s*(.55+r()*.6))}};
 for(let t=0,n=0;t<900&&n<62;t++){const a=r()*2*PI,d=13+Math.pow(r(),.7)*150,x=Math.sin(a)*d,y=Math.cos(a)*d; if(land(x,y)<.5||Math.abs(Math.atan2(x,y))<.13&&d<44)continue; n++; clump(x,y,.55+r()*(.5+d*.008),3+r()*3|0)}
 for(const o of rocks)if(!o.big&&r()<.7)clump(o.x+(r()-.5)*o.rx*2,o.y-o.ry*1.1,.35+o.rx*.18,3);
 // and what grows on the ledges
 for(const o of rocks)if(!o.big&&o.h>3){const n=o.h>30||r()<.5?0:3; for(let i=0;i<n;i++){const a=r()*2*PI,k=o.rx*.62*(o.top||.8)*r(); bush(o.x+Math.cos(a)*k+(o.lean?.[0]||0),o.y+Math.sin(a)*k,o.z+o.h*.80,Math.min(1.1,o.rx*.22)*(.7+r()*.6))}}
 const g=new T.InstancedBufferGeometry(), b=new T.InstancedInterleavedBuffer(new Float32Array(F),8); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('c',at(b,4,0)); g.setAttribute('k',at(b,4,4)); g.instanceCount=F.length/8;
 bushM=add(new T.Mesh(g,shader(LIGHT+`attribute vec4 c,k;uniform sampler2D gust;uniform float time,wind;varying vec2 e;varying vec4 K;varying vec3 P;varying float s;void main(){e=position.xy;K=k;P=c.xyz;float g=texture2D(gust,gu(P.xy)).r;P.x+=(g-.4)*.35*c.w*wind+sin(time*2.6+k.w*6.28)*.05*c.w*min(wind,1.5);s=shade(c.xyz+k.xyz*.3);
  float a=k.w*6.28+sin(time*1.7+k.w*40.)*.05*wind;vec2 o=mat2(cos(a),sin(a),-sin(a),cos(a))*e*c.w;gl_Position=projectionMatrix*(viewMatrix*vec4(P,1.)+vec4(o,0.,0.));P+=vec3(0.,0.,0.);}`,
  LIGHT+`varying vec2 e;varying vec4 K;varying vec3 P;varying float s;void main(){lt_=1.-s;float r=length(e),a=atan(e.y,e.x),lf=.66+.17*sin(a*5.+K.w*20.)+.12*sin(a*9.+K.w*50.)+(tn(e*3.+K.w*60.)-.5)*.5;if(r>lf)discard;
  float n=tn(e*2.4+K.w*90.),k=dot(K.xyz,SUN)+(n-.5)*.5+(K.w-.5)*.3;vec3 l=mix(${C('#2f5a5c')},${C('#4d8a72')},smoothstep(-.05,.02,k));l=mix(l,${C('#86bb82')},smoothstep(.38,.45,k));l=mix(l,${C('#c4dc92')},smoothstep(.76,.82,k));
  float u=K.z*.7-K.y*.4+(n-.5)*.5;vec3 d=mix(${C('#171c3c')},${C('#26344f')},smoothstep(-.05,.02,u));d=mix(d,${C('#3c5463')},smoothstep(.38,.44,u));d=mix(d,${C('#587570')},smoothstep(.72,.78,u));vec3 c=air(mix(l,d,s),P);${OUT}}`)),1)}
// ------------------------------------------------ mountains closing the back: three ranges, cut in planes, sunk in air
{const rg=(x,y,f,s)=>{let v=0,a=1,t=0; for(let o=0;o<5;o++){v+=a*(1-Math.abs(vn(x*f+s+o*17,y*f+s*.7))*2); t+=a; a*=o?.5:.42; f*=2.07} return v/t};
 const H=(x,y)=>{const d=Math.hypot(x,y), az=Math.atan2(x,y); let h=0; for(const [r0,w,top,f,s] of [[440,85,58,.0120,3],[580,110,185,.0082,41],[740,140,345,.0060,77]]){const e=1-Math.pow(sat(Math.abs(d-r0)/w),1.4); if(e>0){const m=Math.pow(sat((rg(x,y,f,s)-.34)/.58),1.35)*(.55+.85*(vn(Math.cos(az)*3+s,Math.sin(az)*3)+.5)); h=Math.max(h,e*m*top)}} return h-4};
 const P=[],I=[],NA=620,ND=60,A=PI; for(let j=0;j<=ND;j++)for(let i=0;i<=NA;i++){const a=-A+2*A*i/NA,r=345+(880-345)*j/ND,x=Math.sin(a)*r,y=Math.cos(a)*r,e=3.2,h=H(x,y); let n=[-(H(x+e,y)-H(x-e,y))/(2*e),-(H(x,y+e)-H(x,y-e))/(2*e),1],l=Math.hypot(...n); P.push(x,y,h,...n.map(v=>v/l))}
 for(let j=0;j<ND;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i; I.push(a,a+1,a+NA+2,a,a+NA+2,a+NA+1)}
 const g=new T.BufferGeometry(), b=new T.InterleavedBuffer(new Float32Array(P),6); g.setIndex(new T.BufferAttribute(new Uint32Array(I),1)); g.setAttribute('position',at(b,3,0)); g.setAttribute('n',at(b,3,3));
 add(new T.Mesh(g,shader(`attribute vec3 n;varying vec3 p,N;void main(){p=position;N=n;gl_Position=projectionMatrix*viewMatrix*vec4(p*vec3(3.4,3.4,2.5),1.);}`,LIGHT+`varying vec3 p,N;void main(){float d=length(p.xy),n1=tn(vec2(p.x*.045,p.z*.10+p.y*.02)),n2=tn(vec2(p.x*.16+p.z*.10,p.z*.26)),k=dot(normalize(N),normalize(vec3(-.74,-.42,.52)))+(n1-.5)*.34+(n2-.5)*.16;
  vec3 a=mix(${C('#3f58a4')},${C('#5672bd')},smoothstep(.02,.08,k));a=mix(a,${C('#8c86c4')},smoothstep(.36,.42,k));a=mix(a,${C('#e3a9b4')},smoothstep(.60,.66,k));
  float sn=smoothstep(.0,.04,(p.z-mix(74.,112.,smoothstep(520.,760.,d))+(n1-.5)*80.+(n2-.5)*26.)/90.);a=mix(a,mix(${C('#8ea6e2')},${C('#ffffff')},smoothstep(.38,.44,k)),sn*.92);
  float f=mix(.30,.52,smoothstep(420.,800.,d))*(.5+.5*fd);f=min(f,.93);f=mix(f,.94,smoothstep(mix(26.,74.,smoothstep(450.,760.,d)),-4.,p.z+(n1-.5)*8.)*.9+.0);vec3 c=mix(tint(a,smoothstep(.36,.42,k)*(1.-pk*.6)),mix(fgF,fgL,.55),f);${OUT}}`)),5)}
// ------------------------------------------------ far trees and birds
{const r=dice(5), F=[]; for(let i=0;i<900;i++){const q=dice(i/9|0)(),a=q*2*PI+(r()-.5)*.16,d=230+dice((i/9|0)+500)()*330+(r()-.5)*26,x=Math.sin(a)*d,y=Math.cos(a)*d,h=landF(x,y); if(h<.4)continue; F.push(x,y,h-1,5+r()*8)} const g=new T.InstancedBufferGeometry(), b=new T.InstancedInterleavedBuffer(new Float32Array(F),4), V=[]; for(let i=0;i<4;i++){const w=.34-.07*i,z=i*.23; V.push(-w,0,z,w,0,z,0,0,z+.36)} g.setAttribute('position',new T.BufferAttribute(new Float32Array(V),3)); g.setAttribute('c',at(b,4,0)); g.instanceCount=F.length/4;
 add(new T.Mesh(g,shader(`attribute vec4 c;varying vec3 P;varying float u;void main(){u=position.z;P=c.xyz+position*c.w;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,LIGHT+`varying vec3 P;varying float u;void main(){vec3 c=mix(${C('#5d9a86')},${C('#2f6a68')},smoothstep(.0,1.,u+(tn(P.xz*.4)-.5)*.6));c=air(c,P);${OUT}}`)),2)}
{const r=dice(31), F=[]; for(let i=0;i<22;i++)F.push(r()*6.28,.35+r()*.65,r(),r()); const g=new T.InstancedBufferGeometry(), b=new T.InstancedInterleavedBuffer(new Float32Array(F),4); g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,.28,0,0,-.22,0,-.55,.10,1,0,.28,0,0,-.22,0,.55,.10,1,-.55,.10,1,-.35,-.05,.8,-1.15,-.14,1.4,.55,.10,1,.35,-.05,.8,1.15,-.14,1.4]),3)); g.setAttribute('a',at(b,4,0)); g.instanceCount=22;
 add(new T.Mesh(g,shader(`attribute vec4 a;uniform float time;varying float d;void main(){float t=time*(.05+.03*a.z)+a.x,f=sin(time*(3.2+a.w*2.)+a.x*9.)*smoothstep(-.2,.6,sin(time*.35+a.x*5.));vec3 c=vec3(13.+cos(t)*13.*a.y,88.+sin(t)*26.*a.y,33.+a.z*14.+sin(t*2.)*1.5);float h=t+1.5708;vec3 p=position*(.62+.5*a.w);p.z*=.38*f+.12;p.xy=mat2(cos(h-1.57),sin(h-1.57),-sin(h-1.57),cos(h-1.57))*p.xy;d=a.z;gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.);}`,`uniform vec3 shC;varying float d;void main(){vec3 c=mix(${C('#27315a')},${C('#5a7ab0')},d*.7)*shC;${OUT}}`)),2)}
// ------------------------------------------------ clouds: grown from noise, drifting and changing very slowly. Drawn a strip a frame, three sheets turning
const CW=2048,CH=512,CN=48, sheets=[0,1,2].map(()=>new T.WebGLRenderTarget(CW,CH,{depthBuffer:false,type:T.HalfFloatType,wrapS:T.RepeatWrapping}));
const AZ=PI,EL=1.0; // radians to each side, and up
const VEL='.0048'; // radians a second: a cloud takes over four minutes to cross the picture
const cloudP=pass(NOISE+`
#define VEL ${VEL}
uniform float ct;
float bil(vec3 p){return 1.-abs(pn(p))*2.2;}
float body(vec2 a,float t,float f){float an=a.x-t*VEL;vec3 q=vec3(cos(an)*2.1,sin(an)*2.1,a.y*3.+t*.0065);vec2 w=vec2(pn(q*1.3+7.),pn(q*1.3+19.));q+=vec3(-sin(an)*w.x,cos(an)*w.x,w.y)*.55;
 float d=pn(q*.9+3.)*1.25+(bil(q*2.3)-.62)*.34*mix(.7,1.,f)+((bil(q*5.1+4.)-.62)*.17+pn(q*11.)*.09)*f;
 float V=.04+.26*(1.-cos(a.x))+.10*sin(a.x*3.+1.); return d+.20-smoothstep(.02+V,.62+V,a.y)*.95+smoothstep(.10,.0,a.y)*.10;}
void main(){vec2 a=vec2((v.x*2.-1.)*${AZ.toFixed(5)},v.y*${EL.toFixed(2)});float t=ct;float an=a.x-t*VEL;vec2 cy=vec2(cos(an),sin(an));float dry=pn(vec3(cy*34.,a.y*70.))*.10+pn(vec3(cy*90.,a.y*130.))*.06;
 float d=body(a,t,1.)+dry*.7,b0=body(a,t,.12),l=b0-body(a+vec2(-.075,.085),t,.12); float e=smoothstep(.015,.055,d); float lit=smoothstep(.02,.065,l+dry*.8-(d-.25)*.16), mid=smoothstep(-.14,-.09,l+dry);
 {vec2 h=vec2(-.030,.034);float z=body(a,t,.75)-body(a+h,t,.75);lit*=mix(.42,1.,smoothstep(-.035,.012,z+dry*.35));}
 float wisp=smoothstep(.10,.55,fn(vec3(cy*2.2,a.y*8.+t*.007))-.18-a.y*.25)*.55;
 gl_FragColor=vec4(d,mid,lit,wisp);}`,{ct:{value:0}});
R.autoClear=true; let cPhase=0,cTime=0; const cSpan=6; // seconds between two sheets
const strip=(rt,k,n)=>{const y0=Math.floor(CH*k/n),y1=Math.floor(CH*(k+1)/n); rt.scissorTest=true; rt.scissor.set(0,y0,CW,y1-y0); R.setRenderTarget(rt); R.render(cloudP.s,flat)};
for(let i=0;i<3;i++){cloudP.m.uniforms.ct.value=i*cSpan; strip(sheets[i],0,1)}
const skyU={A:{value:sheets[0].texture},B:{value:sheets[1].texture},mixv:{value:0}}; let done=CN;
Object.assign(U,{k0:c3(),k1:c3(),k2:c3(),k3:c3(),cA:c3(),cB:c3(),cC:c3(),sunC:c3(),ovc:f1(),puf:f1(1),moon:f1(),deep:f1(),disc:f1(),star:f1(),glow:f1()});
const skyF=LIGHT+`uniform vec4 zap;uniform float zapB;uniform sampler2D A,B;uniform float mixv,ovc,puf,moon,deep,disc,star,glow,time;uniform vec3 k0,k1,k2,k3,cA,cB,cC,sunC;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
// stars: one in some cells, a few with four points, each breathing on its own
vec3 stars(float az,float el){vec3 c=vec3(0.);for(int k=0;k<3;k++){if(k==2&&deep<.01)break;float f=k==0?46.:k==1?17.:92.;vec2 g=vec2(az*cos(el*.8),el)*f,i=floor(g),q=fract(g)-.5;float h=hs(i+float(k)*31.);if(h<(k==0?.60:k==1?.80:.45))continue;
  vec2 o=q-(vec2(hs(i+7.),hs(i+19.))-.5)*.6;float tw=.55+.45*sin(time*(1.+3.*hs(i+3.))+h*90.),r=length(o)*f*.0+length(o);float a=smoothstep(k==1?.075:.10,.0,r)*tw*(k==2?.55*deep:1.);
  if(k==1)a+=(smoothstep(.40,.0,abs(o.x))*smoothstep(.022,.0,abs(o.y))+smoothstep(.40,.0,abs(o.y))*smoothstep(.022,.0,abs(o.x)))*tw*.9;c+=a*mix(vec3(1.,.82,.72),vec3(.72,.86,1.),hs(i+11.));}return c;}
float dk(vec2 p){return tn(p*1.7)*.52+tn(p*3.9+7.)*.30+tn(p*8.3+3.)*.18;}
vec3 skyc(vec3 d){float el=asin(clamp(d.z,-1.,1.)),az=atan(d.x,d.y);vec2 u=vec2(az/${(2*AZ).toFixed(5)}+.5,clamp(el/${EL.toFixed(2)},.002,.998));vec2 s=vec2(${(+VEL*cSpan/(2*AZ)).toFixed(6)},0.);vec4 k=mix(texture2D(A,u-s*mixv),texture2D(B,u+s*(1.-mixv)),mixv); // each sheet glides with the wind, so only the shapes blend
 float n=(tn(vec2(d.x*9.+d.y*4.+16.,el*26.))-.5)*.10; vec3 c=mix(k0,k1,smoothstep(.0,.20,el+n)); c=mix(c,k2,smoothstep(.14,.42,el+n)); c=mix(c,k3,smoothstep(.36,.80,el+n));
 float sd=dot(d,SUN),ang=acos(clamp(sd,-1.,1.)); c=mix(c,sunC,glow*(exp(-ang*3.2)*.62+exp(-ang*10.)*.38));
 if(star>.01){float b=sin(az)*.8+el*1.25-.62+(tn(vec2(d.x*5.+d.y*3.+16.,d.z*6.-d.y*3.+8.))-.5)*.34,ml=exp(-b*b*mix(17.,9.,deep)),f1=tn(vec2(d.x*5.2+d.y*3.+17.3,d.z*7.-d.y*3.+13.)),f2=tn(vec2(d.x*13.+d.y*8.+16.5,d.z*17.-d.y*8.+16.));
  vec3 nb=mix(${C('#5a2f9e')},${C('#e0569a')},smoothstep(.42,.60,f1));nb=mix(nb,${C('#59c3e6')},smoothstep(.58,.70,f2)*.55);nb=mix(nb,${C('#ffd9c4')},smoothstep(.62,.72,f1*.6+f2*.4)*.8);
  vec3 nd=mix(vec3(.030,.055,.20),vec3(.10,.22,.50),smoothstep(.40,.56,f1));nd=mix(nd,vec3(.36,.62,.86),smoothstep(.54,.68,f1*.5+f2*.5));nd=mix(nd,vec3(1.,.84,.70),smoothstep(.60,.72,f1*.6+f2*.4)*exp(-b*b*40.));nb=mix(nb,nd,deep);
  c=mix(c,nb,star*(1.-moon)*mix(1.,.42,deep)*ml*smoothstep(.36,.56,f1*.6+f2*.4)*.72*smoothstep(.06,.34,el)); c+=stars(az,el)*star*smoothstep(.10,.40,el)*(1.1+1.2*ml);}
 c=mix(c,k0,k.a*.40*puf); float near=exp(-ang*2.4),cover=0.;
 // the deck: a low ceiling seen in perspective, painted in broad strokes. It comes and goes by opacity, never by changing its outline
 if(ovc>.004&&d.z>-.02){vec2 P=d.xy/(max(d.z,0.)+.27)*.80+vec2(3.1-time*.0045,2.3+time*.0012);vec2 w=vec2(tn(P*1.1+3.),tn(P*1.1+19.))-.5;vec2 sP=normalize(SUN.xy+1e-3)*.16;
  float n0=dk(P+w*.38),n1=dk(P+w*.38+sP),g=n0-n1+(tn(P*vec2(9.,13.))-.5)*.035;
  vec3 q=mix(cA,cB,smoothstep(.40,.47,n0+g*.6));q=mix(q,mix(cB,cC,.38),smoothstep(.52,.60,n0+g));q=mix(q,mix(cB,cC,.72),smoothstep(.030,.075,g)*smoothstep(.44,.54,n0));
  q=mix(q,cC,smoothstep(.55,1.,near)*smoothstep(.36,.62,n0)*.7);q=mix(q,mix(k0,k1,.35),smoothstep(.30,.02,el)*.75);
  float al=ovc*mix(smoothstep(.415,.475,n0),1.,smoothstep(.55,.95,ovc));cover=al;c=mix(c,q,al);}
 float D=k.r,e=smoothstep(.015,.055,D)*puf,thin=1.-smoothstep(.05,.34,D);
 // light on the heaps: one lit side, puffs inside it, and a bright edge only close to the sun
 float edge=smoothstep(.42,.80,near*(1.+thin*.75))*step(.01,glow),lt=max(k.b*(1.-.45*ovc),edge); vec3 w=mix(cA,cB,max(k.g,edge)); w=mix(w,cC,lt); w=mix(w,cC*1.25,near*near*thin*glow*.9);
 w=mix(w,mix(k0,k1,.4),smoothstep(.24,.0,el)*.55); c=mix(c,w,e*.95); cover=max(cover,e);
 c=mix(c,sunC*1.7,disc*smoothstep(.060,.052,ang+(n*.03))*(1.-cover*.55));
 if(moon>.01&&ang<.12){vec3 mr_=normalize(cross(SUN,vec3(0.,0.,1.)));vec2 m=vec2(dot(d,mr_),dot(d,cross(mr_,SUN)))/.078;float sea=smoothstep(.49,.56,tn(m*1.25+vec2(5.3,2.1))*.7+tn(m*3.1+9.)*.3);
  c=mix(c,mix(vec3(1.02,1.01,.96),vec3(.66,.72,.86),sea),moon*smoothstep(1.,.955,length(m))*(1.-cover*.62));}
 if(zap.z>.002){vec2 h=normalize(d.xy+1e-5);float x=h.x*zap.y-h.y*zap.x,fr=step(0.,dot(h,zap.xy)),za=length(vec2(x,(el-.20)*.8)),L=zap.z*fr;                // lightning, far behind the towers: the clouds light up from inside
  c*=1.+L*5.*exp(-za*3.4);c+=vec3(.40,.44,.86)*L*exp(-za*4.6)*.42;
  if(zapB>.01){float j=(tn(vec2(el*20.+16.,zap.w*3.1))-.5)*.20+(tn(vec2(el*80.+16.,zap.w*7.))-.5)*.045,w=.0021+.0022*smoothstep(.0,.4,el),b=smoothstep(w*2.,w*.7,abs(x-j))*smoothstep(.52,.34,el),k=zap.w>16.?1.:-1.,x2=j+k*max(.21-el,0.)*(.55+(tn(vec2(el*60.+16.,zap.w*5.))-.5)*1.1);
   b=max(b,smoothstep(w*1.4,w*.4,abs(x-x2))*step(el,.21)*smoothstep(.05,.12,el)*.8);c=mix(c,vec3(1.25,1.22,1.55),b*zapB*fr);c+=vec3(.45,.42,.95)*exp(-abs(x-j)*42.)*zapB*fr*smoothstep(.55,.3,el)*.5;}}
 return c;}`;
add(new T.Mesh(new T.SphereGeometry(4600,48,24),shader(`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,skyF+`varying vec3 d;void main(){vec3 c=skyc(normalize(d));${OUT}}`,skyU,T.DoubleSide,{depthWrite:false})),9);
// ------------------------------------------------ water: a second look at the scene from under it, broken by the wind
const refRT=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:0}), vcam=new T.PerspectiveCamera(), refM={value:new T.Matrix4()}; refRT.texture.generateMipmaps=false; let water;
water=add(new T.Mesh(sheetG,shader(LIGHT+SHEET+`uniform mat4 refM;varying vec3 p;varying vec4 r;varying float D;void main(){vec2 w=spot();p=vec3(w,0.);D=-hAt(w);r=refM*vec4(p,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,NOISE+LIGHT+`uniform sampler2D ref,gust,wav;uniform float time,wind,glow,star;uniform vec3 sunC;varying vec3 p;varying vec4 r;varying float D;
#define D Dn
 void main(){float d=length(p-cameraPosition),Dn=d<80.?-hAt(p.xy):-hAt(p.xy);if(Dn<-.06)discard;float g=texture2D(gust,gu(p.xy)).r,gs=mr(g,.32,.68,0.,1.),w=min(wind,2.5)*(.35+.9*gs),fl=time*.16;
  // the wind only wrinkles it: long flat marks that slide and change, far slower than the grass
  vec3 a=vec3(p.x*.55-time*.05*wind,p.y*1.15+fl,time*.16),b=vec3(p.x*1.5-time*.09*wind,p.y*3.6+fl*2.,time*.27+8.); float n1=pn(a),n2=pn(b),n3=pn(b*vec3(1.9,2.1,1.2)+3.);
  vec2 o=vec2(n1*.6+n2*.5,n1*.9+n2*.8+n3*.35)*(.07+.40*w)*.042;
  // what has touched it: real waves, run on a grid, bend the picture and lift a pale crest
  vec2 du=(p.xy-dm.xy)/dm.z;float hh=0.,cr=0.;vec2 gw=vec2(0.);if(du.x>.005&&du.x<.995&&du.y>.005&&du.y<.995){vec2 e=vec2(1./640.);hh=texture2D(wav,du).r;gw=vec2(texture2D(wav,du+vec2(e.x,0.)).r-texture2D(wav,du-vec2(e.x,0.)).r,texture2D(wav,du+vec2(0.,e.y)).r-texture2D(wav,du-vec2(0.,e.y)).r);cr=hh+n2*.02;}
  o+=clamp(gw*.55,-.10,.10);
  o/=1.+d*.022; vec2 u=r.xy/r.w; vec3 m=texture2D(ref,clamp(u+vec2(o.x*.45,o.y),.002,.998)).rgb;
  float s=shade(vec3(p.xy,.02)),dp=D*3.2+(n1+n2*.5)*.12; vec3 v=normalize(cameraPosition-p); float fr=mix(.55,.96,pow(1.-clamp(v.z,0.,1.),1.7));
  lt_=1.-s;vec3 deep=mix(${C('#6fa9c4')},${C('#39406f')},s),sh=mix(${C('#e6d6c0')},${C('#75688f')},s),c=tint(mix(sh,deep,smoothstep(.05,.40,dp)),lt_),hi=mix(mix(fgL,vec3(1.),.55),tint(${C('#a9a4cc')},0.),s); c=mix(c,m*mix(vec3(.90,.97,1.),vec3(.80,.84,.98),s),fr);
  float st=n2+n3*.5; c=mix(c,c*vec3(.66,.80,.90),smoothstep(.16,.20,st)*min(1.,.10+w*.5)*.40);                         // the back of a ripple
  c=mix(c,hi,smoothstep(.30,.33,-n2*.9+n1*.35+gs*.05*wind)*min(1.,w*.9)*mix(.55,.28,s)*smoothstep(90.,20.,d));   // and its bright side
  c=mix(c,hi,smoothstep(.045,.075,cr)*.80); c=mix(c,c*vec3(.55,.68,.82),smoothstep(-.035,-.075,hh)*.55);
  // the sun's road on it, and stars broken small
  vec3 rn=normalize(vec3(o.x*5.+gw.x*2.,o.y*5.+gw.y*2.+n1*.05,1.)),rl=reflect(-v,rn);float rd=max(dot(rl,SUN),0.),spk=smoothstep(.10,.34,n3+n2*.6+n1*.3); c+=sunC*glow*(1.-s*.75)*(smoothstep(.955,.985,rd+spk*.03)*spk*1.3+pow(rd,24.)*.22);
  {vec2 g=p.xy*vec2(2.2,3.4),i=floor(g),q=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),tw=pow(max(0.,sin(time*(1.2+h*2.)+h*80.)),8.);c+=mix(vec3(1.,.75,.8),vec3(.75,.85,1.),h)*step(.90,h)*tw*smoothstep(.16,.0,length(q*vec2(1.,.7)))*star*smoothstep(60.,18.,d)*1.6;}
  c=mix(c,hi,smoothstep(.012,.006,abs(D-.016-n1*.012-sin(time*.5+p.x)*.002))*smoothstep(-.05,.10,n2+n1*.5)*.6);   // the lip of the water on the sand
  c=haze(c,vec3(p.xy,0.));${OUT}}`,{ref:{value:refRT.texture},refM})),4);
const noMirror=[]; const V3=()=>new T.Vector3(), plane=new T.Plane(), cp=new T.Vector4(), qv=new T.Vector4();
const mirror=()=>{const t=V3(); cam.getWorldDirection(t).add(cam.position); vcam.position.set(cam.position.x,cam.position.y,-cam.position.z); vcam.up.set(0,0,-1); vcam.lookAt(t.x,t.y,-t.z); vcam.near=cam.near; vcam.far=cam.far; vcam.projectionMatrix.copy(cam.projectionMatrix); vcam.updateMatrixWorld(); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
 refM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
 plane.setFromNormalAndCoplanarPoint(new T.Vector3(0,0,1),V3()).applyMatrix4(vcam.matrixWorldInverse); cp.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant); const M=vcam.projectionMatrix,e=M.elements; qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]); cp.multiplyScalar(2/cp.dot(qv)); e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1-.003;e[14]=cp.w; vcam.projectionMatrixInverse.copy(M).invert();
 const hid=[water,tufts,...noMirror].filter(o=>o.visible); hid.forEach(o=>o.visible=false); R.setRenderTarget(refRT); R.render(S,vcam); hid.forEach(o=>o.visible=true)};
// ------------------------------------------------ what is alive on it
const L=window.ALIVE({T,R,S,U,DM,LIGHT,NOISE,OUT,C,shader,add,pass,flat,land,rocks,dice,mix,sat,ss,V3,ground,landP,bytes,lin,buf,at}); noMirror.push(L.ring.m);
for(const o of window.MACHINES||[])L.reg(o.id,o);
// ------------------------------------------------ shadows: the land's are cast again only when the sun has moved, the machines' every frame
const mapRT=n=>{const r=new T.WebGLRenderTarget(n,n); r.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType); r.depthTexture.minFilter=r.depthTexture.magFilter=T.NearestFilter; return r}, smRT=mapRT(2048), sdRT=mapRT(1024);
const caster=new T.Mesh(small.geometry.clone(),new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})); caster.geometry.setIndex(new T.BufferAttribute(new Uint32Array(VS.i),1)); caster.frustumCulled=false; caster.visible=false; S.add(caster);
const LC=new T.OrthographicCamera(-58,58,58,-58,1,260), LD=new T.OrthographicCamera(-1,1,1,-1,1,120), sunAt=new T.Vector3(9,9,9), castC=V3();
const aim=(cm,c,far)=>{cm.up.set(0,0,1); cm.position.copy(c).addScaledVector(SUN,far*.5); cm.lookAt(c); cm.updateMatrixWorld(); cm.matrixWorldInverse.copy(cm.matrixWorld).invert()};
const only=(set,cm,rt)=>{const was=S.children.map(o=>o.visible); S.children.forEach(o=>o.visible=set.includes(o)); R.setRenderTarget(rt); R.render(S,cm); S.children.forEach((o,i)=>o.visible=was[i])};
const castLand=()=>{const q=V3().set(U.dm.value.x+48,U.dm.value.y+48,0); if(sunAt.distanceTo(SUN)<.008&&castC.distanceTo(q)<.1)return; sunAt.copy(SUN); castC.copy(q); aim(LC,q,260); U.sm.value=white; U.smOn.value=0; only([caster,bushM],LC,smRT); U.smM.value.multiplyMatrices(LC.projectionMatrix,LC.matrixWorldInverse); U.sm.value=smRT.depthTexture; U.smOn.value=1};
const castMachines=()=>{const M=L.list.filter(m=>m.out); U.smDOn.value=0; if(!M.length)return; const lo=V3().set(1e9,1e9,0),hi=V3().set(-1e9,-1e9,0); for(const m of M){const r=m.R*1.3; lo.set(Math.min(lo.x,m.x-r),Math.min(lo.y,m.y-r),0); hi.set(Math.max(hi.x,m.x+r),Math.max(hi.y,m.y+r),Math.max(hi.z,m.H*1.1+m.z+m.lift))}
 const c=lo.clone().add(hi).multiplyScalar(.5), r=hi.clone().sub(lo).length()/2+.5; Object.assign(LD,{left:-r,right:r,top:r,bottom:-r,near:.5,far:r*2+2}); LD.updateProjectionMatrix(); aim(LD,c,r*2+2); U.smD.value=white; M.forEach(m=>m.mesh.material=m.dm); only(M.map(m=>m.mesh),LD,sdRT); M.forEach(m=>m.mesh.material=m.mat); U.smDM.value.multiplyMatrices(LD.projectionMatrix,LD.matrixWorldInverse); U.smD.value=sdRT.depthTexture; U.smDOn.value=1};
// ------------------------------------------------ rain, and what floats in the air
Object.assign(U,{mote:f1()});
{const r=dice(17), N=1500, F=new Float32Array(N*4).map(()=>r()), g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('a',new T.InstancedBufferAttribute(F,4)); g.instanceCount=N;
 const m=add(new T.Mesh(g,shader(`attribute vec4 a;uniform float time,wind,rainA;uniform vec3 eye;uniform vec2 fw;varying vec2 e;varying float f;void main(){e=position.xy;vec2 C=eye.xy+fw*17.,o=a.xy*42.,g=o+floor((C-o)/42.+.5)*42.;float d=length(g-eye.xy);vec3 P=vec3(g,0.);float h=11.+d*.45+eye.z,v=15.+4.*a.w;P.z=h*(1.-fract(a.z*7.+time*v/h))-1.;vec3 dir=normalize(vec3(-.10*wind,0.,1.));float l=(.55+.7*a.w)*(1.+d*.02);P.x+=P.z*-.10*wind;P+=dir*position.y*l;P.x+=position.x*(.0032+d*.00072);f=step(a.w,rainA)*(1.-smoothstep(30.,40.,d))*smoothstep(2.6,6.5,d);if(P.z<-.02||rainA<.02)P=vec3(0.,-90.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  LIGHT+`varying vec2 e;varying float f;void main(){gl_FragColor=vec4(mix(fgL,vec3(1.),.55),f*rainFade(e));
  #include <colorspace_fragment>
  }`.replace('rainFade(e)','(.16+.40*smoothstep(.55,.0,e.y))*smoothstep(1.,.7,abs(e.x)+e.y*.3)'),{},T.DoubleSide,L.KEEP)),25); noMirror.push(m);
 // where each one lands: a crown of droplets thrown up and falling back, and on water a ring that opens
 const quad=(n,v)=>{const F=new Float32Array(n*4).map(()=>r()),g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('a',new T.InstancedBufferAttribute(F,4)); g.instanceCount=n; return g};
 const HIT=LIGHT+DROP+`attribute vec4 a;uniform float time;uniform vec2 fw;varying vec2 e;varying vec4 K;
 vec4 hit(float cs,float SZ,out float d){vec2 C=eye.xy+fw*SZ*.42,g=a.xy*SZ;g+=floor((C-g)/SZ+.5)*SZ;vec4 D=dropAt(floor(g/cs),cs,time);d=length(D.xy-eye.xy);vec2 f=abs(g-C)/(SZ*.5);if(max(f.x,f.y)>.94||rainA<.02)D.z=9.;return D;}`;
 const m2=add(new T.Mesh(quad(1100,[-1,-.12,0,1,-.12,0,1,1.1,0,-1,1.1,0]),shader(HIT+`void main(){e=position.xy;float big=step(a.w,.42),d;vec4 D=hit(mix(.45,1.,big),mix(17.,30.,big),d);float L=mix(.26,.40,big),ag=D.z/L;gl_Position=vec4(0.,0.,-9.,1.);if(ag>=1.)return;
  float h=hAt(D.xy),z=h<.015?.0:h+.20;K=vec4(ag,D.w,h<.015?1.:0.,big);float s=mix(.11,.23,big)*(.75+.5*D.w)*(1.+d*.030);vec4 c=viewMatrix*vec4(D.xy,z,1.);c.xy+=e*s;gl_Position=projectionMatrix*c;}`,
  LIGHT+`varying vec2 e;varying vec4 K;float h1(float n){return fract(sin(n*91.7)*4375.85);}void main(){float g=K.x,A=0.;
  for(int i=0;i<6;i++){float f=float(i)+K.y*37.,sx=(float(i)+.5)/3.-1.+(h1(f)-.5)*.3,vy=1.9+1.5*h1(f+3.);vec2 q=vec2(sx*g*.95,vy*g-(vy+.25)*g*g),v=normalize(vec2(sx*.95,vy-2.*(vy+.25)*g)),o=e-q;o=vec2(dot(o,v),dot(o,vec2(-v.y,v.x)));o.x*=.55;float R=(.060+.045*h1(f+5.))*(1.-.45*g);A=max(A,smoothstep(R,R*.45,length(o)));}
  A=max(A,smoothstep(.055,.02,abs(e.x))*smoothstep(.0,.05,sin(g*3.14)*.62-e.y)*step(0.,e.y)*K.z*K.w);                       // on water the big ones throw a little column
  A=max(A,smoothstep(1.,.5,length(e*vec2(2.6,7.)))*smoothstep(.30,.0,g)*.8);if(A<.03)discard;
  vec3 c=mix(fgL,vec3(1.),.45)*min(vec3(1.),liC*1.15+.10);gl_FragColor=vec4(c,A*.80*(1.-g*g*.6));
  #include <colorspace_fragment>
  }`,{},T.DoubleSide,L.KEEP)),24); noMirror.push(m2);
 const m4=add(new T.Mesh(quad(1500,[-1,-1,0,1,-1,0,1,1,0,-1,1,0]),shader(HIT+`void main(){e=position.xy;float d;vec4 D=hit(mix(.45,1.,step(a.w,.30)),mix(17.,30.,step(a.w,.30)),d);float ag=D.z/.68;gl_Position=vec4(0.,0.,-9.,1.);if(ag>=1.||hAt(D.xy)>-.004)return;
  K=vec4(ag,D.w,0.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(D.xy+e*(.05+(.20+.16*D.w)*sqrt(ag))*(1.+d*.012),.014,1.);}`,
  LIGHT+`varying vec2 e;varying vec4 K;void main(){float r=length(e),g=K.x,w=mix(.26,.10,g),A=smoothstep(w,.0,abs(r-.86))+.55*smoothstep(w*.8,.0,abs(r-.46))*smoothstep(.15,.4,g);A*=(1.-g)*(1.-g)*.75;if(A<.02)discard;vec3 c=mix(fgL,vec3(1.),.35)*min(vec3(1.),liC*1.15+.10);gl_FragColor=vec4(c,min(A,.8));
  #include <colorspace_fragment>
  }`,{},T.DoubleSide,L.KEEP)),23); noMirror.push(m4);
 // motes: seeds in the morning, dust at noon, sparks once the stars are out
 const K=420, G3=new Float32Array(K*4).map(()=>r()), g3=new T.InstancedBufferGeometry(); g3.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g3.setIndex([0,1,2,0,2,3]); g3.setAttribute('a',new T.InstancedBufferAttribute(G3,4)); g3.instanceCount=K;
 const m3=add(new T.Mesh(g3,shader(`attribute vec4 a;uniform float time,wind,mote,star;uniform vec3 eye;uniform vec2 fw;varying vec2 e;varying float tw,h;void main(){e=position.xy;h=a.w;vec2 C=eye.xy+fw*13.,o=a.xy*34.+vec2(time*.10*(.4+wind)*(1.+a.z),0.),g=o+floor((C-o)/34.+.5)*34.;float d=length(g-eye.xy);vec3 P=vec3(g,.35+5.5*a.z*a.z+.02*d+max(0.,eye.z-6.)*a.z);P+=vec3(sin(time*.31+a.x*40.),cos(time*.23+a.z*50.),sin(time*.4+a.y*60.)*.6)*.35;tw=.25+.75*pow(.5+.5*sin(time*(.8+1.9*a.x)+a.z*80.),3.);
  float s=(mix(.014,.075,star*step(.55,a.x))+.012*a.w)*(1.+d*.035)*step(fract(a.x*13.7+a.w),mote);vec4 c=viewMatrix*vec4(P,1.);c.xy+=e*s*(.5+.7*tw);gl_Position=projectionMatrix*c;}`,`uniform float star,mote;uniform vec3 sunC;varying vec2 e;varying float tw,h;void main(){float r=length(e),a=smoothstep(.45,.10,r)*.8,x=(smoothstep(.07,.0,abs(e.x))*smoothstep(1.,.0,abs(e.y))+smoothstep(.07,.0,abs(e.y))*smoothstep(1.,.0,abs(e.x)))+smoothstep(.24,.0,r);a=mix(a,x,star)*tw;vec3 c=mix(sunC,mix(vec3(1.,.72,.86),vec3(.70,.88,1.),step(.5,h)),star);gl_FragColor=vec4(c,clamp(a,0.,1.));
  #include <colorspace_fragment>
  }`,{},T.DoubleSide,{...L.KEEP,blendDst:T.OneFactor})),26); noMirror.push(m3)}
const lampRT=new T.WebGLRenderTarget(384,384,{depthBuffer:false,type:T.HalfFloatType}), lampS=new T.Scene(); U.lamp.value=lampRT.texture;
{const r=dice(77), N=64, F=new Float32Array(N*4).map(()=>r()), g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); g.setAttribute('a',new T.InstancedBufferAttribute(F,4)); g.instanceCount=N;
 add(new T.Mesh(g,shader(LIGHT+`attribute vec4 a;uniform float time;uniform vec2 fw;varying vec2 e;varying float on_,k_;void main(){e=position.xy;float on;vec3 P=flyAt(a,time,fw,on);on_=on*fly;k_=fract(a.y*9.7+a.z);float d=length(P-cameraPosition);vec4 c=viewMatrix*vec4(P,1.);c.xy+=e*(.42+.34*step(.62,k_))*(1.+d*.022)*(.55+.45*on);gl_Position=projectionMatrix*c;if(on_<.01)gl_Position=vec4(0.,0.,-9.,1.);}`,
  `varying vec2 e;varying float on_,k_;void main(){float r=length(e),big=step(.62,k_),core=smoothstep(mix(.105,.075,big),.02,r),h=pow(max(0.,1.-r),2.6);
  float x=(smoothstep(.030,.0,abs(e.x))*pow(max(0.,1.-abs(e.y)),2.)+smoothstep(.030,.0,abs(e.y))*pow(max(0.,1.-abs(e.x)),2.))*big*on_;
  vec3 c=mix(vec3(1.,.46,.10),vec3(1.,.80,.30),h);c=mix(c,vec3(1.,.97,.74)*1.9,core);gl_FragColor=vec4(c*1.7,clamp(h*.20+x*.42+core,0.,1.)*on_);
  #include <colorspace_fragment>
  }`,{},T.DoubleSide,{...L.KEEP,blendDst:T.OneFactor})),27);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...U,lamp:{value:null}},transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:LIGHT+`attribute vec4 a;uniform float time;uniform vec2 fw;varying vec2 e;varying float on_;void main(){e=position.xy;float on;vec3 P=flyAt(a,time,fw,on);on_=on;gl_Position=vec4(((P.xy-dm.xy)/dm.z)*2.-1.+e*2.8/dm.z*2.,0.,1.);}`,
  fragmentShader:`varying vec2 e;varying float on_;void main(){float h=max(0.,1.-length(e));gl_FragColor=vec4(h*h*on_,0.,0.,1.);}`})); m.frustumCulled=false; lampS.add(m)}
// ------------------------------------------------ the day: ten lights, and wherever you are between two of them
Object.assign(U,{mist:f1(),mh:f1(3),mC:c3(),mL:c3(),rimC:c3(),bloom:f1()});
const COL={fogF:'fgF',fogL:'fgL',mC:'mC',mL:'mL',sc:'sunC'}, NUM={sunk:'sunk',fd:'fd',wall:'wallX',ovc:'ovc',puf:'puf',moon:'moon',deep:'deep',fly:'fly',pk:'pk',mist:'mist',mh:'mh',disc:'disc',glow:'glow',rain:'rainA',wet:'wet',star:'star',mote:'mote',bl:'bloom'}, ST=window.DAY.map(o=>({...o,...Object.fromEntries(Object.keys(COL).map(k=>[k,lin(o[k])])),sky:o.sky.map(lin),cl:o.cl.map(lin)}));
const setDay=x=>{x=Math.max(0,Math.min(ST.length-1,x)); const i=Math.min(ST.length-2,Math.floor(x)), f=ss(.04,.96,x-i), a=ST[i], b=ST[i+1], mv=(u,p,r)=>{u.x=mix(p.x??p[0],r.x??r[0],f);u.y=mix(p.y??p[1],r.y??r[1],f);u.z=mix(p.z??p[2],r.z??r[2],f)};
 for(const k in NUM)U[NUM[k]].value=mix(a[k],b[k],f); for(const k in COL)mv(U[COL[k]].value,a[k],b[k]); a.sky.forEach((_,k)=>mv(U['k'+k].value,a.sky[k],b.sky[k])); a.cl.forEach((_,k)=>mv(U['c'+'ABC'[k]].value,a.cl[k],b.cl[k])); mv(U.liC.value,a.lit,b.lit); mv(U.shC.value,a.shd,b.shd); mv(U.rimC.value,a.rim,b.rim); mv(SUN,a.sun,b.sun); SUN.normalize()};
let day=0, dayT=0; setDay(0);
// ------------------------------------------------ the last passes. Air: mist and shafts of light, marched at a quarter of the size. Then the brush: every pixel takes
// the calmest patch around it (Kuwahara), so edges read as strokes; and the sun draws the edge of whatever stands against it
Object.assign(U,{cF:c3(),cR:c3(),cU:c3(),cE:c3(),brushA:f1(1),asp:f1(1)}); const VIEW='uniform vec3 cF,cR,cU,cE;';
let rt=null; const volRT=new T.WebGLRenderTarget(8,8,{depthBuffer:false,type:T.HalfFloatType});
const volP=pass(VIEW+LIGHT+`uniform sampler2D tex;uniform float time,mist,mh;uniform vec3 mC,mL;
void main(){vec3 ray=cF+cR*(v.x*2.-1.)+cU*(v.y*2.-1.);float D=texture2D(tex,v).a;D=D>0.?min(D,700.):700.;float jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),ph=pow(max(dot(normalize(ray),SUN),0.),5.),T=1.;vec3 acc=vec3(0.);
 for(int i=0;i<18;i++){float x=(float(i)+jt)/18.,t=D*x*x,dt=D*2.*x/18.;vec3 p=cE+ray*t;float h=max(p.z,0.);
  float n=tn(p.xy*mix(vec2(.17,.11),vec2(.045,.030),smoothstep(20.,160.,t))+vec2(-time*.030,time*.011)+h*.05)*.62+tn(p.xy*vec2(.52,.35)-vec2(time*.052,0.)+h*.3)*.38,dn=mist*exp(-h/mh)*mix(smoothstep(.40,.62,n)*1.5,1.,smoothstep(5.,18.,mh)*.6)*.013;
  float li=(1.-max(wall(p)*.8,max(thrown(p),cloudS(p))));acc+=T*(1.-exp(-dn*dt))*mix(mC,mL*(.85+1.1*ph),li);T*=exp(-dn*dt);}
 gl_FragColor=vec4(acc,T);}`);
const brushP=pass(VIEW+LIGHT+`uniform sampler2D tex,vol,b1,b2;uniform float bloom;uniform vec2 px;uniform float brushA,glow,disc,asp,time;uniform vec3 rimC,sunC;void main(){vec4 t0=texture2D(tex,v);vec3 best=t0.rgb;float lo=1e9;
 if(brushA>.5)for(int s=0;s<8;s++){float a=float(s)*.7854;vec2 e=vec2(cos(a),sin(a)),o=vec2(-e.y,e.x);vec3 m=vec3(0.),q=vec3(0.);
  for(int i=0;i<3;i++)for(int j=-1;j<=1;j++){vec3 c=min(texture2D(tex,v+(e*float(i)*1.15+o*float(j)*float(i)*.42)*px).rgb,vec3(1.6));m+=c;q+=c*c;}
  m/=9.;q=abs(q/9.-m*m);float k=q.r+q.g+q.b;if(k<lo){lo=k;best=m;}}
 vec3 c=best,ray=cF+cR*(v.x*2.-1.)+cU*(v.y*2.-1.),rn=normalize(ray);float D=t0.a;
 // rim: is there open air behind this edge, on the side the sun is?
 vec3 R1=normalize(cR),U1=normalize(cU);float sr=dot(SUN,rn);vec3 sp=SUN-rn*sr;vec2 sd=vec2(dot(sp,R1),dot(sp,U1));sd/=length(sd)+1e-4; if(D<1700.){float w=clamp(46./D,1.1,3.1);float d1=texture2D(tex,v+sd*px*w).a,d2=texture2D(tex,v+sd*px*w*.5).a,jp=smoothstep(.10,.18,(d1-D)/D)*.75+smoothstep(.10,.18,(d2-D)/D)*.25;
  if(jp>.01){vec3 P=cE+ray*D;float o=(1.-cloudS(P))*(1.-.72*max(thrown(P+SUN*.6),thrownD(P+SUN*.3)))*smoothstep(-.75,.45,sr)*smoothstep(.0,.05,P.z);c+=rimC*jp*o*mix(1.,.05,smoothstep(32.,170.,D))*(.35+.65*smoothstep(.02,.35,dot(c,vec3(.33))));}}
 vec4 a=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);a+=texture2D(vol,v+o*px*3.)*.25;} c=c*a.a+a.rgb;
 if(!(c.r+c.g+c.b<1e3))c=mix(fgF,fgL,.5);
  // bloom: what is bright spills into the air around it
  c+=(texture2D(b1,v).rgb*.42+texture2D(b2,v).rgb*.75)*bloom;
  // the sun in the eye
 vec3 sv=vec3(dot(SUN,R1),dot(SUN,U1),dot(SUN,normalize(cF)));if(sv.z>.05&&glow>.02){vec2 su=vec2(sv.x/length(cR),sv.y/length(cU))/sv.z*length(cF)*.5+.5,dv=(v-su)*vec2(asp,1.);float vis=0.;for(int i=0;i<8;i++){float an=float(i)*.785;vis+=step(4000.,texture2D(tex,clamp(su+vec2(cos(an)/asp,sin(an))*.022,.002,.998)).a)*.125;} float in_=smoothstep(-.15,.05,min(min(su.x,1.-su.x),min(su.y,1.-su.y)));vis*=in_;float r=length(dv);
  c+=sunC*glow*(vis*(exp(-r*9.)*.42+exp(-abs(dv.y)*95.)*exp(-abs(dv.x)*3.4)*.30*disc)+exp(-r*2.6)*.10*(.4+.6*vis));}
 c=mix(c,1.-exp(-c*1.25),smoothstep(.75,1.6,max(c.r,max(c.g,c.b)))*.8);${OUT}}`,{vol:{value:volRT.texture},b1:{value:null},b2:{value:null}});
const BL=[4,8,8,16,16].map(k=>({k,rt:new T.WebGLRenderTarget(8,8,{depthBuffer:false,type:T.HalfFloatType})}));
const brightP=pass(`uniform sampler2D tex,vol;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(tex,v+o*px).rgb,vec3(2.5))*.25;}vec4 a=texture2D(vol,v);c=c*a.a+a.rgb;if(!(c.r+c.g+c.b<1e3))c=vec3(0.);gl_FragColor=vec4(c*smoothstep(.80,1.35,max(c.r,max(c.g,c.b))),1.);}`,{vol:{value:volRT.texture}});
const blurP=pass(`uniform sampler2D tex;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);c+=texture2D(tex,v+px*float(i)*1.4).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`);
const bloomRun=(w,h)=>{brightP.m.uniforms.tex.value=rt.texture; brightP.m.uniforms.px.value.set(1.5/w,1.5/h); R.setRenderTarget(BL[0].rt); R.render(brightP.s,flat); for(let i=1;i<5;i++){const s=BL[i-1].rt,t=BL[i].rt; blurP.m.uniforms.tex.value=s.texture; blurP.m.uniforms.px.value.set(i%2?1/t.width:0,i%2?0:1/t.height); R.setRenderTarget(t); R.render(blurP.s,flat)}};
// ------------------------------------------------ the camera: one finger looks around; pinch goes forward and back; two fingers sliding go sideways, and up and down
let yaw=0,pit=0, ty=0,tp=0, gx=0,gy=0,tgx=0,tgy=0, up=4.8,tup=4.8, floor_=0, W=0,H=0,half=.5,dpr=1,brush=true,base=0; const ROAM=150;
const lim=()=>{tp=Math.max(-1.0,Math.min(.55,tp)); tup=Math.max(1.5,Math.min(44,tup)); const d=Math.hypot(tgx,tgy); if(d>ROAM){tgx*=ROAM/d;tgy*=ROAM/d}
 for(const o of rocks){if(o.big||tup+floor_>o.z+o.h+1.2)continue; const dx=tgx-o.x,dy=tgy-o.y,l=Math.hypot(dx,dy),r=o.rx*1.15+1; if(l<r){tgx=o.x+dx/(l||1)*r;tgy=o.y+dy/(l||1)*r}}};
const go=(f,s)=>{const c=Math.cos(ty),n=Math.sin(ty); tgx+=-n*f+c*s; tgy+=c*f+n*s; lim()};
const size=()=>{const r=frame.getBoundingClientRect(); if(!r.width||!r.height)return; W=r.width;H=r.height; const as=W/H, vf=as>=1.2?2*Math.atan(Math.tan(.655)/Math.max(as,1.6)):Math.min(1.12,2*Math.atan(Math.tan(.40)/as));
 half=Math.atan(Math.tan(vf/2)*as); base=as<1?.03:.085; cam.fov=vf*180/PI; cam.aspect=as; cam.updateProjectionMatrix(); R.setPixelRatio(dpr); R.setSize(W,H,false); refRT.setSize(Math.round(W*dpr*.6),Math.round(H*dpr*.6)); refRT.setSize(Math.round(W*dpr*.45),Math.round(H*dpr*.45)); BL.forEach(b=>b.rt.setSize(Math.max(8,Math.round(W*dpr/b.k)),Math.max(8,Math.round(H*dpr/b.k)))); volRT.setSize(Math.round(W*dpr*.25),Math.round(H*dpr*.25)); rt?.dispose(); rt=null; lim()};
const pts=new Map(); let gap=0, mid=null, sel=null, ringOn=0;
const rayAt=(x,y)=>{const r=frame.getBoundingClientRect(), d=V3().set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2,.5).unproject(cam).sub(cam.position).normalize(); return d};
const floorAt=(x,y,z=.1)=>{const d=rayAt(x,y), t=d.z<-.012?(z-cam.position.z)/d.z:110; return cam.position.clone().addScaledVector(d,Math.min(t,110))};
const pick=(x,y)=>{const d=rayAt(x,y); let best=null,bt=1e9; for(const m of L.list){if(!m.out)continue; const c=Math.cos(m.yaw),s=Math.sin(m.yaw),ox=cam.position.x-m.x,oy=cam.position.y-m.y,O=[c*ox+s*oy,c*oy-s*ox,cam.position.z-m.z-m.lift],D=[c*d.x+s*d.y,c*d.y-s*d.x,d.z]; let a=0,b=1e9; for(let k=0;k<3;k++){const pad=.02*Math.hypot(ox,oy),lo=(m.box[0][k]-pad-O[k])/D[k],hi=(m.box[1][k]+pad-O[k])/D[k]; a=Math.max(a,Math.min(lo,hi)); b=Math.min(b,Math.max(lo,hi))} if(a<b&&a<bt){bt=a;best=m}} return best};
// tap a machine and it is yours: the view goes behind it, and wherever your thumbs land two sticks are born. Left: ahead, back and the turn. Right: the view round it.
// Tap the ground to let go. Tap the ground twice, or lay the phone on its side, for the big screen: no black frame, nothing but the scene and a faint slider
const STICK=58, now=()=>performance.now(), keys=new Set(), stick=[{x:0,y:0},{x:0,y:0}]; let selT=-1e9, lastTap=-1e9, freeT=0, lookT=-1e9, ch=0, from=null, rise=.10;
const take=m=>{if(sel)sel.want=null; sel=m; behind=!!m; clearTimeout(freeT); if(m){selT=now(); ch=0; from=[gx,gy,up,pit]; rise=.10; lookT=now()} else {tgx=gx;tgy=gy;tup=up;tp=pit;ty=yaw}};
const TVQ=matchMedia('(orientation:landscape) and (pointer:coarse) and (max-height:540px)'), tv=on=>{document.documentElement.classList.toggle('tv',on); requestAnimationFrame(size)}; tv(TVQ.matches); TVQ.addEventListener('change',()=>tv(TVQ.matches));
const tapAt=(x,y,t)=>{const m=pick(x,y); if(m&&m!==sel){take(m); lastTap=-1e9; return} if(m)return; clearTimeout(freeT); if(t-lastTap<340){lastTap=-1e9; tv(!document.documentElement.classList.contains('tv')); return} lastTap=t; if(sel)freeT=setTimeout(()=>take(null),350)};
// the left thumb points at the screen, so what it means depends on where you look from: up is away from you, right is right, whatever way the machine is facing.
const read2=dt=>{const raw=[[0,0],[0,0]]; for(const k of [0,1]){let x=0,y=0; if(sel)for(const p of pts.values())if(p.side===k&&p.far){x=(p.x-p.ox)/STICK; y=(p.oy-p.y)/STICK} if(k===0&&sel){const K=q=>keys.has(q)?1:0; x+=K('d')-K('a'); y+=K('w')-K('s')} const l=Math.hypot(x,y), g=l<.17?0:Math.min(1,(l-.17)/.78)/l; raw[k]=[x*g,y*g]}
 const q=1-Math.exp(-dt*16); for(const k of [0,1]){const o=stick[k],off=!raw[k][0]&&!raw[k][1]; o.x=off?0:o.x+(raw[k][0]-o.x)*q; o.y=off?0:o.y+(raw[k][1]-o.y)*q}
 if(!sel)return; const l=Math.hypot(stick[0].x,stick[0].y); if(l<.01){sel.want=null; return} sel.want={a:Math.atan2(stick[0].y,stick[0].x)+yaw,m:l}};
cv.addEventListener('pointerdown',e=>{const r=frame.getBoundingClientRect(); let side=e.clientX<r.left+r.width/2?0:1; if(sel)for(const p of pts.values())if(p.side===side){side=-1;break} pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,ox:e.clientX,oy:e.clientY,t:e.timeStamp,far:false,solo:!pts.size,side}); cv.setPointerCapture(e.pointerId); gap=0; mid=null});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId); if(!p)return; const dx=e.clientX-p.x,dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY; if(!p.far&&Math.hypot(p.x-p.x0,p.y-p.y0)>7)p.far=true;
 if(sel)return;                                                                                                       // a stick's centre is where the thumb landed, and stays there
 if(pts.size===1){const k=2*half/W*1.15; if(e.shiftKey||e.buttons===2){go(0,-dx*.03*(1+up*.12)); tup+=dy*(.012+up*.004)} else if(p.far){ty+=dx*k; tp+=dy*k*.8}} else {for(const q of pts.values())q.solo=false; const [a,b]=[...pts.values()], g=Math.hypot(a.x-b.x,a.y-b.y), c=[(a.x+b.x)/2,(a.y+b.y)/2], far=14+up*1.3; if(gap&&mid){go(Math.log(Math.max(g,20)/Math.max(gap,20))*far*1.45,-(c[0]-mid[0])*far/W*1.3); tup+=(c[1]-mid[1])*(.016+up*.006)} gap=g; mid=c} lim()});
for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,e=>{const p=pts.get(e.pointerId); pts.delete(e.pointerId); gap=0; mid=null; if(p&&n==='pointerup'&&!p.far&&p.solo&&!pts.size&&e.timeStamp-p.t<380)tapAt(e.clientX,e.clientY,e.timeStamp)});
// the view of the one you drive. It goes where the machine goes and never turns by itself once you push: only your right thumb turns it
let behind=false, foc=[0,0,0], shove=[0,0]; const chase=dt=>{read2(dt); if(!sel)return; const m=sel, D=5+m.H*1.25+m.R*2.2/Math.min(1,half*2.1), R_=stick[1]; if(ch===0){foc=[m.x,m.y,m.z]; shove=[0,0]}
 if(Math.hypot(R_.x,R_.y)>0){lookT=now(); ty-=R_.x*Math.abs(R_.x)**.3*2.0*dt; rise=Math.max(-.06,Math.min(.95,rise+R_.y*.9*dt))}
 if(behind){const w=L.wrap(m.yaw+(m.nose||0)-PI/2-ty); if(m.want||R_.x||R_.y||Math.abs(w)<.01)behind=false; else ty+=w*(1-Math.exp(-dt*3.4))}                      // only when you take one: the view comes round behind it, and stops the moment a thumb pushes
 const kf=1-Math.exp(-dt*7); foc[0]+=(m.x-foc[0])*kf; foc[1]+=(m.y-foc[1])*kf; foc[2]+=(m.z-foc[2])*(1-Math.exp(-dt*2));
 ch=Math.min(1,ch+dt/1.5); const k=ss(0,1,ch), z=Math.max(1.5,m.H*.34+1.1+D*Math.sin(rise)), d=D*Math.cos(Math.max(0,rise)), aim=Math.atan2(foc[2]+m.H*.62-(floor_+z),d)-base+ss(6,44,z)*.26, X=foc[0]+Math.sin(yaw)*d, Y=foc[1]-Math.cos(yaw)*d;
 tgx=X; tgy=Y; tup=mix(from[2],z,k); tp=mix(from[3],aim,k); lim(); const ks=1-Math.exp(-dt*4); shove[0]+=(tgx-X-shove[0])*ks; shove[1]+=(tgy-Y-shove[1])*ks; gx=tgx=mix(from[0],X+shove[0],k); gy=tgy=mix(from[1],Y+shove[1],k)};
const bring=(m,x,y,yaw)=>{m.out=true; m.mesh.visible=true; [x,y]=L.clear(m,x,y); Object.assign(m,{x,y,tx:x,ty:y,yaw,vx:0,vy:0,lift:0,sx:0,sy:0,vsx:0,vsy:0,pit:0,roll:0,vp:0,vr:0,f:0,om:0,st:0,idle:true,want:null,side:0,gear:1}); for(const f of m.feet)f.u=-1; L.plant(m)};
let opened=false; const open1=()=>{opened=true; // all of them, all the way round you: two ahead, the others out of sight until you turn
 for(const [id,o,d,w] of [['strider',.16,38,-.45],['walker',-.13,20,.75],['deck',1.15,31,.5],['hauler',2.15,25,-.9],['dome',3.10,33,.35],['dozer',4.15,18,1.1],['bike',5.15,16,-.8]]){const m=L.byId[id]; if(!m)continue; const a=-yaw+(Math.abs(o)<.5?o*Math.min(1.5,half*2.4):o); bring(m,Math.sin(a)*d,Math.cos(a)*d,-PI/2-a+w)}};
// ------------------------------------------------ the storm in the night rain: a strike has a place and a distance. You see it at once; the sound walks, 343 metres each second
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches, bolt={t:9,next:3.5,az:0,d:1000,show:0,seed:1,log:[]};
const strike=()=>{const r=Math.random; bolt.t=0; bolt.az=r()<.7?-yaw+(r()-.5)*Math.min(1.2,half*2.2):r()*2*PI; bolt.d=600+2700*r(); bolt.show=r()<.62?1:0; bolt.seed=r()*32; bolt.next=9+15*r(); bolt.log.push([U.time.value,bolt.d]); window.soundBox?.thunder(bolt.d,bolt.az)};
const storm=dt=>{const k=Math.max(0,1-Math.abs(day-7)*1.7); bolt.t+=dt; if(k>.3&&(bolt.next-=dt)<0)strike(); const t=bolt.t, e=t>2?0:(CALM?.25*Math.exp(-t*3):Math.exp(-t*8)+(t>.17?.75*Math.exp(-(t-.17)*4.6):0)), I=e*k*(1.05-.55*bolt.d/3300); U.zap.value.set(Math.sin(bolt.az),Math.cos(bolt.az),I,bolt.seed); U.zapB.value=CALM?0:Math.min(1,e*1.5)*bolt.show*k;
 if(I>.002)for(const [u,a] of [[U.shC,.13],[U.liC,.10],[U.fgL,.10],[U.fgF,.05]]){u.value.x=(u.value.x??u.value.r)+I*a*.80; u.value.y+=I*a*.90; u.value.z+=I*a*1.5}};
// ------------------------------------------------ the light on the left
{const s=$('day'),k=$('knob'),l=$('dayname'),N=ST.length-1; let hide=0; const show=()=>{l.classList.add('on'); clearTimeout(hide); hide=setTimeout(()=>l.classList.remove('on'),1700)};
 const put=(x,quiet)=>{dayT=Math.max(0,Math.min(N,x)); const i=Math.round(dayT); s.style.setProperty('--at',dayT/N); const a=ST[Math.floor(dayT)].ui,b=ST[Math.ceil(dayT)].ui,c=new T.Color(a).lerp(new T.Color(b),dayT%1); s.style.setProperty('--glow','#'+c.getHexString()); l.textContent=ST[i].name; s.setAttribute('aria-valuenow',dayT.toFixed(2)); s.setAttribute('aria-valuetext',ST[i].name); if(!quiet)show()};
 s.setAttribute('aria-valuemax',N); s.style.setProperty('--track',`linear-gradient(${ST.map(o=>o.ui).join()})`); const at=e=>{const r=$('rail').getBoundingClientRect(); let x=(e.clientY-r.top)/r.height*N; const n=Math.round(x); if(Math.abs(x-n)<.12)x=n; put(x)}; let d=false;
 s.addEventListener('pointerdown',e=>{d=true; s.setPointerCapture(e.pointerId); at(e)}); s.addEventListener('pointermove',e=>d&&at(e)); for(const n of ['pointerup','pointercancel'])s.addEventListener(n,()=>d=false);
 s.addEventListener('keydown',e=>{const m={ArrowDown:.25,ArrowRight:.25,ArrowUp:-.25,ArrowLeft:-.25,PageDown:1,PageUp:-1,Home:-N,End:N}[e.key]; if(m){e.preventDefault(); put(dayT+m)}}); put(0,true); setTimeout(show,900); window.putDay=put}
cv.addEventListener('wheel',e=>{e.preventDefault(); const q=v=>Math.max(-60,Math.min(60,v)); go(-q(e.deltaY)*(e.ctrlKey?.16:.05)*(1+up*.05),q(e.deltaX)*.04)},{passive:false});
cv.addEventListener('keydown',e=>{const q=e.key.toLowerCase(); if('wasd'.includes(q)&&q.length===1){keys.add(q); return} if(e.key==='Escape'){take(null); return} const i='1234567'.indexOf(e.key); if(i>=0&&L.list[i]){take(L.list[i]); return}
 const k={ArrowLeft:[.05,0,0],ArrowRight:[-.05,0,0],ArrowUp:[0,0,1.6],ArrowDown:[0,0,-1.6],PageUp:[0,0,0,1.5],PageDown:[0,0,0,-1.5]}[e.key]; if(!k)return; e.preventDefault(); lookT=now(); ty+=k[0]; if(sel){rise=Math.max(-.06,Math.min(.95,rise+k[2]*.04+(k[3]||0)*.04)); return} tp+=k[1]; tup+=k[3]||0; go(k[2],0)});
cv.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase())); addEventListener('blur',()=>keys.clear());
if(CALM)U.wind.value=0;
{const so=window.SOUND&&window.SOUND({day:()=>day,wind:()=>U.wind.value,yaw:()=>yaw}); if(so)window.soundBox=so}
cv.addEventListener('contextmenu',e=>e.preventDefault());
// ------------------------------------------------ run
dpr=Math.min(devicePixelRatio||1,2); new ResizeObserver(size).observe(frame); size(); L.follow(0,0,0,1);
if(new URLSearchParams(location.search).has('t'))window.probe={shot:()=>{draw();return cv.toDataURL('image/jpeg',.9)},U,R,L,cam,day:x=>{putDay(x);day=x},put:(id,x,y,a=0)=>bring(L.byId[id],x,y,a),pts,take:id=>{take(L.byId[id]||null);selT-=9e3;lookT-=9e3},key:(k,on)=>on?keys.add(k):keys.delete(k),stick,bolt,strike,tv,sel:()=>sel?.id,run:s=>{for(let i=0;i<s*30;i++)tick(1/30)},count:()=>S.children.concat(tufts.children).filter(o=>o.geometry).map(o=>Math.round((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.geometry.instanceCount===Infinity||!o.geometry.instanceCount?1:o.geometry.instanceCount))),go:(y,p,x=0,z=0,h=4.8)=>{ty=yaw=y;tp=pit=p;tgx=gx=x;tgy=gy=z;tup=up=h;floor_=Math.max(land(x,z),0)},at:()=>[gx,gy,up,yaw,pit],land,jump:t=>{U.time.value+=t}};
let last=0,slow=0,seen=0,sheet=0;
const step=now=>{requestAnimationFrame(step); const dt=Math.min(.05,(now-last)/1000||0), raw=now-last; last=now; if(!W)return;
 if(raw<400&&++seen>30){slow+=raw>30?1:-.5; slow=Math.max(0,slow); if(slow>50&&dpr>1){dpr=Math.max(1,dpr-.25); slow=0; size()}}   // a phone that can't keep up gets fewer pixels
 tick(dt); draw()};
const tick=dt=>{if(!opened&&W)open1(); U.time.value+=dt; const f=1-Math.exp(-dt*9); yaw+=(ty-yaw)*f; chase(dt); pit+=(tp-pit)*f; gx+=(tgx-gx)*f*.7; gy+=(tgy-gy)*f*.7; up+=(tup-up)*f*.7; floor_+=(Math.max(land(gx,gy),0)-floor_)*(1-Math.exp(-dt*4)); L.follow(gx,gy,-Math.sin(yaw),Math.cos(yaw));
 const dd=dayT-day; if(Math.abs(dd)>.0005)day+=dd*(1-Math.exp(-dt*.9)); else day=dayT; setDay(day); storm(dt); U.drift.value.x-=dt*.0075*(.6+.4*U.wind.value); U.drift.value.y+=dt*.0024;   // the light takes its time
 L.update(dt); L.sims(dt,U.rainA.value); const q=L.ring.un, on=sel&&now()-selT<1400; ringOn+=((on?1:0)-ringOn)*(1-Math.exp(-dt*11)); q.on.value=ringOn; if(on){const m=sel; q.at.value.set(m.x,m.y,m.R*1.28,m.yaw+(m.nose||0))} L.ring.m.visible=ringOn>.03};
const draw=()=>{const t=U.time.value;
 // clouds: sheets A and B are on show, C is painted meanwhile
 const n=Math.floor(t/cSpan); if(n>sheet){if(n===sheet+1){while(done<CN)strip(sheets[(sheet+2)%3],done++,CN); sheet=n} else {sheet=n; for(let i=0;i<3;i++){cloudP.m.uniforms.ct.value=(n+i)*cSpan; strip(sheets[(n+i)%3],0,1)}} done=n?0:CN}
 if(done<CN){cloudP.m.uniforms.ct.value=(sheet+2)*cSpan; strip(sheets[(sheet+2)%3],done++,CN)}
 skyU.A.value=sheets[sheet%3].texture; skyU.B.value=sheets[(sheet+1)%3].texture; skyU.mixv.value=t/cSpan-sheet;
 const p=base+pit-ss(6,44,up)*.26; U.eye.value.set(gx,gy,floor_+up); U.fw.value.set(-Math.sin(yaw),Math.cos(yaw)); cam.position.copy(U.eye.value); cam.up.set(0,0,1); cam.lookAt(cam.position.x-Math.sin(yaw)*Math.cos(p),cam.position.y+Math.cos(yaw)*Math.cos(p),cam.position.z+Math.sin(p)); cam.updateMatrixWorld();
 cam.position.z+=L.shake.z*.5; cam.rotateX(L.shake.z*.012); cam.updateMatrixWorld();
 {const h=Math.tan(cam.fov*PI/360); cam.getWorldDirection(U.cF.value); U.cR.value.set(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(h*cam.aspect); U.cU.value.set(0,1,0).applyQuaternion(cam.quaternion).multiplyScalar(h); U.cE.value.copy(cam.position); U.asp.value=cam.aspect}
 R.setRenderTarget(gustRT); R.render(gustP.s,flat); if(U.fly.value>.01){R.setRenderTarget(lampRT); R.clear(); R.render(lampS,flat)} castLand(); castMachines(); mirror();
 const w=Math.round(W*dpr),h=Math.round(H*dpr); if(!rt)rt=new T.WebGLRenderTarget(w,h,{samples:4,type:T.HalfFloatType}); R.setRenderTarget(rt); R.render(S,cam);
 volP.m.uniforms.tex.value=rt.texture; R.setRenderTarget(volRT); R.render(volP.s,flat); bloomRun(w,h); brushP.m.uniforms.b1.value=BL[2].rt.texture; brushP.m.uniforms.b2.value=BL[4].rt.texture; brushP.m.uniforms.tex.value=rt.texture; const k=Math.max(1,h/620); brushP.m.uniforms.px.value.set(k/w,k/h); U.brushA.value=brush?1:0; R.setRenderTarget(null); R.render(brushP.s,flat);
 msg.classList.add('gone');
};
requestAnimationFrame(step);
};
if(!window.THREE||!window.TUFTS)say("The scene didn't load. Check your connection and reload.");
else setTimeout(()=>{try{start()}catch(e){console.error(e); say("This browser can't draw the meadow in 3D.")}},30);
}
