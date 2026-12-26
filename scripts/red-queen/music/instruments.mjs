// The village band, recorded: node scripts/red-queen/music/instruments.mjs
// Marcos, 25 Dec: "Music engine is heavy in creation, light on implementation". Every instrument is modelled here, slowly
// and well (plucked strings, struck bars, reeds, bows, skins, each in a small wooden room), a few notes of each, and kept
// as one file, songs/band.mp3, with songs/band.js to say where each note is. The phone plays them back: one recorded note
// a sound, bent a tone or two to its pitch. Nothing is synthesised there.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const SR=32000,OS=2,HR=SR*OS,OUT=new URL('../../../public/kit/red-queen/songs/',import.meta.url).pathname;
const hz=m=>440*2**((m-69)/12);let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},nz=()=>rnd()*2-1;
// ---- filters
function biquad(x,type,f,q,gain=0,sr=HR){const w=2*Math.PI*Math.min(f,sr*.48)/sr,c=Math.cos(w),a=Math.sin(w)/(2*q),A=10**(gain/40);let b0,b1,b2,a0,a1,a2;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='hp'){b0=(1+c)/2;b1=-1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='bp'){b0=a;b1=0;b2=-a;a0=1+a;a1=-2*c;a2=1-a}else{b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a1=-2*c;a2=1-a/A}
 let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}return x}
const half=x=>{biquad(x,'lp',SR*.44,.54);biquad(x,'lp',SR*.44,1.31);const y=new Float64Array(x.length/OS|0);for(let i=0;i<y.length;i++)y[i]=x[i*OS];return y};
// a small wooden room: eight delays feeding each other, dark
function room(x,wet=.2,t60=.7){const D=[1031,1153,1277,1409,1523,1637,1759,1873].map(d=>Math.round(d*SR/44100)),L=D.map(d=>new Float64Array(d)),p=D.map(()=>0),lp=D.map(()=>0),g=D.map(d=>10**(-3*d/SR/t60)),y=new Float64Array(x.length),pre=Math.round(.009*SR);
 for(let i=0;i<x.length;i++){let s=0;const o=L.map((l,k)=>l[p[k]]);for(const v of o)s+=v;s*=.25;const v=i>=pre?x[i-pre]:0;for(let k=0;k<8;k++){lp[k]+=(o[k]-s-lp[k])*.55;L[k][p[k]]=v+lp[k]*g[k];p[k]=(p[k]+1)%D[k]}let r=0;for(let k=0;k<8;k++)r+=(k&1?-1:1)*o[k];y[i]=x[i]+r*wet}return y}
// ---- plucked strings: a burst going round a string, losing its brightness as it goes
function string(m,sec,{pos=.18,bright=.5,t60=2.5,soft=2600,body=[],click=0}){const f=hz(m),n=sec*HR|0,y=new Float64Array(n),N=HR/f,ex=new Float64Array(Math.ceil(N)+2);for(let i=0;i<N;i++)ex[i]=nz();
 biquad(ex,'lp',soft+f*1.5,.6);const comb=Math.max(1,Math.round(N*pos));const e2=ex.map((v,i)=>v-(i>=comb?ex[i-comb]:0));
 const S=(1-bright)*.5,dly=N-S-.5,I=Math.floor(dly),fr=dly-I,ap=(1-fr)/(1+fr),g=10**(-3/f/t60);let l1=0,a1=0,b1=0;const buf=new Float64Array(I+1);let p=0;
 for(let i=0;i<n;i++){const o=buf[p],lo=(1-S)*o+S*l1;l1=o;const ao=ap*lo+a1-ap*b1;a1=lo;b1=ao;const v=(i<e2.length?e2[i]:0)+g*ao;buf[p]=v;p=(p+1)%buf.length;y[i]=v}
 for(const [bf,q,gn] of body)biquad(y,'pk',bf,q,gn);if(click)for(let i=0;i<HR*.004;i++)y[i]+=nz()*click*(1-i/(HR*.004));return half(y)}
// ---- struck things: their partials, each dying at its own pace, and the knock
function modes(m,sec,parts,{knock=0,kf=1800,kd=.012,att=.0015}={}){const f=hz(m),n=sec*HR|0,y=new Float64Array(n);for(const [r,a,d,dt=0] of parts){const w=2*Math.PI*(f*r+dt)/HR;if(f*r>HR*.22)continue;const ph=rnd()*.4;for(let i=0;i<n;i++)y[i]+=a*Math.sin(w*i+ph)*Math.exp(-6.9*i/HR/d)}
 for(let i=0;i<att*HR;i++)y[i]*=i/(att*HR);if(knock){const k=new Float64Array(kd*6*HR|0).map((_,i)=>nz()*Math.exp(-i/HR/kd));biquad(k,'bp',kf,.9);for(let i=0;i<k.length&&i<n;i++)y[i]+=k[i]*knock}return half(y)}
// ---- held notes: an attack, then a stretch that repeats itself exactly, room and all
// v(t, w) gives the sound at t with w=2*pi*f; its vibrato and its players' small differences all fit the loop a whole number of times
function held(m,make,{att=.38,wet=.2}={}){const f=hz(m);let best=null;for(let n=Math.round(f*.55);n<=f*.85;n++){const s=n*SR/f,e=Math.abs(s/4-Math.round(s/4));if(!best||e<best.e)best={e,n,L:Math.round(s/4)*4}}
 const L=best.L,A=Math.round(att*SR/4)*4,T=A+L*5,x=make({f:best.n*SR/L,L:L/SR,n:T*OS,cyc:Math.max(3,Math.round(5.2*L/SR)),att});const y=room(half(x),wet,.6),out=new Float64Array(A+L+Math.round(.03*SR));
 // the steady part taken from late on, laid from the attack's end, crossed into
 const X=Math.round(.12*SR);for(let i=0;i<out.length;i++){const late=y[i+L*3],k=Math.min(1,Math.max(0,(i-(A-X))/X));out[i]=y[i]*(1-k)+late*k}return{y:out,ls:A/SR,le:(A+L)/SR}}
const TAU=2*Math.PI;
const add=(n,f,parts,vib,amp)=>{const y=new Float64Array(n);for(let i=0;i<n;i++){const t=i/HR,ph=TAU*f*t+vib(t),a=amp(t);let s=0;for(let k=0;k<parts.length;k++){const q=parts[k];if(f*(k+1)>SR*.42)break;s+=q*Math.sin((k+1)*ph)}y[i]=s*a}return y};
const ease=(t,a)=>t<a?(1-Math.cos(Math.PI*t/a))/2:1;
function clarinet(m){const top=Math.max(0,(m-60)/26);return held(m,({f,L,n,cyc})=>{const P=Array.from({length:14},(_,k)=>(k%2?.05+.12*top:1)*1/(k+1)**(1.05+.5*top)*(k?1:1.15)),y=add(n,f,P,t=>.35*ease(Math.max(0,t-.18),.25)*f/440*Math.sin(TAU*cyc/L*t),t=>ease(t,.05)*(1+.05*Math.sin(TAU*cyc/L*t)*ease(t,.4)));biquad(y,'lp',2600,.6);return y},{att:.42})}
function accordion(m){return held(m,({f,L,n})=>{const P=Array.from({length:22},(_,k)=>1/(k+1)**.95*(k%2?.75:1)),y=new Float64Array(n);for(const [d,g] of [[0,1],[2,.75]]){const z=add(n,f+d/L,P,()=>0,t=>ease(t,.06));for(let i=0;i<n;i++)y[i]+=z[i]*g}biquad(y,'pk',900,.9,4);biquad(y,'lp',3000,.6);return y},{att:.36})}
function bow(m,{lp,body,vd=.55,players=1,at=.09}){return held(m,({f,L,n,cyc})=>{const y=new Float64Array(n);for(let p=0;p<players;p++){const ph=rnd()*6,d=players>1?p-(players-1)/2:0,P=Array.from({length:26},(_,k)=>1/(k+1)*(1-.25*Math.sin(k*1.7+p))),z=add(n,f+Math.round(d)/L,P,t=>vd*Math.min(3,f/330)*ease(Math.max(0,t-.14),.3)*Math.sin(TAU*(cyc+(p%2))/L*t+ph),t=>ease(t,at+.03*p)*(1+.06*Math.sin(TAU*2/L*t+ph)));for(let i=0;i<n;i++)y[i]+=z[i]/players}for(const b of body)biquad(y,'pk',...b);biquad(y,'lp',lp,.6);return y},{att:.44,wet:.26})}
function horn(m){return held(m,({f,L,n,cyc})=>{const P=Array.from({length:12},(_,k)=>[1,.8,.55,.32,.18,.1,.06,.035,.02,.012,.008,.005][k]),y=add(n,f,P,t=>.12*Math.sin(TAU*cyc/L*t)*ease(t,.4),t=>ease(t,.09));biquad(y,'lp',f*4.5,.6);return y},{att:.42,wet:.32})}
function ocarina(m){return held(m,({f,L,n,cyc})=>add(n,f,[1,.05,.09,.015],t=>.5*f/700*ease(Math.max(0,t-.2),.25)*Math.sin(TAU*cyc/L*t),t=>ease(t,.045)*(1+.07*Math.sin(TAU*cyc/L*t)*ease(t,.4))),{wet:.26})}
// the village's winds (Marcos, 25 Dec: "Flutes, ocarinas, trumpets, game boy advance and ds Pokémon had more")
// breath: noise that comes round exactly with the loop, so it can be held as long as the note
const air=(n,L,f,q)=>{const N=Math.round(L*HR),r=Float64Array.from({length:N},nz),y=new Float64Array(n);for(let i=0;i<n;i++)y[i]=r[i%N];return biquad(biquad(y,'bp',f,q),'bp',f*1.02,q)};
const blown=(m,parts,{vib=.35,trem=.07,at=.05,wind=.2,wq=5,chiff=.5,scoop=0,lp=5200,wet=.24,wf=1}={})=>held(m,({f,L,n,cyc})=>{const v=t=>vib*f/700*ease(Math.max(0,t-.2),.28)*Math.sin(TAU*cyc/L*t)-(scoop?TAU*f*scoop*.03*Math.exp(-t/.03):0),env=t=>ease(t,at)*(1+trem*Math.sin(TAU*cyc/L*t)*ease(t,.4)),y=add(n,f,parts,v,env),w=air(n,L,f*wf,wq);
 for(let i=0;i<n;i++){const t=i/HR;y[i]+=w[i]*(wind*env(t)+chiff*(t<.012?t/.012:Math.exp(-(t-.012)/.035)))}return biquad(y,'lp',lp,.6)},{att:.4,wet});
const flute=m=>{const h=Math.min(1,Math.max(0,(m-60)/30));return blown(m,[1,.42-.24*h,.2-.13*h,.07-.04*h,.03,.012],{vib:.42,trem:.1,wind:.22,wq:4,chiff:.35})};
const panpipe=m=>blown(m,[1,.04,.17,.02,.045,.008],{vib:.2,trem:.05,at:.035,wind:.5,wq:3,chiff:1.1,scoop:.02,lp:4200,wet:.3});
// a soft trumpet, more hall than fanfare: it opens as it is blown, each partial a little after the one below
function trumpet(m){return held(m,({f,L,n,cyc})=>{const y=new Float64Array(n);for(let k=1;k<=16&&f*k<9000;k++){const fk=f*k,a=(fk<1100?.55+.45*fk/1100:Math.exp(-(fk-1100)/1050))/k**.25,at=.035+.008*k;for(let i=0;i<n;i++){const t=i/HR;y[i]+=a*ease(t,at)*(1+.05*Math.sin(TAU*cyc/L*t)*ease(t,.45))*Math.sin(k*(TAU*f*t+.3*f/440*ease(Math.max(0,t-.25),.3)*Math.sin(TAU*cyc/L*t)))}}biquad(y,'lp',3000,.6);return y},{att:.42,wet:.3})}
function bassoon(m){return held(m,({f,L,n,cyc})=>{const P=Array.from({length:22},(_,k)=>{const q=f*(k+1);return(.32+1.5*Math.exp(-(((q-460)/190)**2))+.45*Math.exp(-(((q-1150)/260)**2)))*Math.exp(-q/1500)}),y=add(n,f,P,t=>.1*Math.sin(TAU*cyc/L*t)*ease(t,.4),t=>ease(t,.045)*(1+.04*Math.sin(TAU*cyc/L*t)*ease(t,.4)));return biquad(y,'lp',2300,.6)},{att:.4,wet:.2})}
// ---- skins, seeds and wood
const skin=(f,sec,o)=>modes(69+12*Math.log2(f/440),sec,[[1,1,.5],[1.59,.5,.28],[2.14,.35,.2],[2.3,.25,.18],[2.65,.2,.14],[2.92,.15,.1]],o);
const burst=(sec,a,d,type,f,q)=>{const n=sec*HR|0,y=new Float64Array(n);for(let i=0;i<n;i++){const t=i/HR;y[i]=nz()*(t<a?t/a:Math.exp(-(t-a)/d))}biquad(y,type,f,q);biquad(y,type,f,q);return half(y)};
const mix=(...a)=>{const y=new Float64Array(Math.max(...a.map(x=>x.length)));for(const x of a)for(let i=0;i<x.length;i++)y[i]+=x[i];return y},scale=(x,k)=>x.map(v=>v*k);
const drop=x=>x;
const GB=[[105,3,5],[210,2.5,4],[430,1.6,2]],UB=[[280,2.2,5],[560,2,3]];
const range=(a,b,s)=>{const r=[];for(let m=a;m<=b;m+=s)r.push(m);return r};
const BAND={
 guitar:range(40,82,6).map(m=>[m,()=>room(string(m,1.9,{pos:.2,bright:.42,t60:m<55?3.4:m<67?2.5:1.7,soft:1700,body:GB,click:.05}),.16)]),
 uke:range(57,87,6).map(m=>[m,()=>room(string(m,.95,{pos:.28,bright:.3,t60:.9,soft:2100,body:UB,click:.04}),.14)]),
 harp:range(43,91,6).map(m=>[m,()=>room(string(m,1.7,{pos:.4,bright:.5,t60:m<60?3:2.1,soft:1300,body:[[240,1,3]]}),.26)]),
 pizz:range(48,84,6).map(m=>[m,()=>room(string(m,.6,{pos:.12,bright:.12,t60:.42,soft:1500,body:[[290,2,6],[470,2,4]],click:.03}),.24)]),
 bass:range(28,52,6).map(m=>[m,()=>room(string(m,1.4,{pos:.24,bright:.12,t60:2.2,soft:700,body:[[62,2,5],[110,2,4]],click:.02}),.08)]),
 marimba:range(45,93,8).map(m=>[m,()=>room(modes(m,.95,[[1,1,m<60?1.1:.7],[3.93,.3,.16],[9.2,.1,.05],[2,.04,.2]],{knock:.35,kf:900+m*8}),.22)]),
 kalimba:range(60,96,6).map(m=>[m,()=>room(modes(m,1.3,[[1,1,1.3],[2.01,.12,.6],[5.4,.22,.12],[8.9,.08,.05],[1,.3,.9,1.1]],{knock:.25,kf:2600,kd:.006}),.24)]),
 box:range(72,102,6).map(m=>[m,()=>room(modes(m,1.5,[[1,1,1.7],[2.76,.18,.5],[5.4,.12,.2],[1,.25,1.3,.8]],{knock:.1,kf:5200,kd:.004}),.3)]),
 piano:range(33,87,6).map(m=>{const f=hz(m),B=.00016*(1+(m-33)/30);return[m,()=>room(biquad(modes(m,1.9,Array.from({length:11},(_,k)=>[(k+1)*Math.sqrt(1+B*(k+1)**2),1/(k+1)**(1.25+m/160)*(k%7===6?.3:1),(m<50?3.4:m<66?2.5:1.6)/(1+.32*k),k<2?.35:0]),{knock:.22,kf:420,kd:.02,att:.004}),'lp',2300,.6,0,SR),.2)]}),
 clarinet:range(52,82,6).map(m=>[m,()=>clarinet(m)]),
 accordion:range(52,82,6).map(m=>[m,()=>accordion(m)]),
 fiddle:range(57,87,6).map(m=>[m,()=>bow(m,{lp:3600,body:[[480,1.2,5],[1150,1.4,3],[2700,1.5,3]],at:.07})]),
 cello:range(38,68,6).map(m=>[m,()=>bow(m,{lp:1900,body:[[110,2,3],[230,1.4,4],[600,1.4,3]],vd:.7,at:.11})]),
 strings:range(48,78,6).map(m=>[m,()=>bow(m,{lp:2000,body:[[400,1,3]],players:4,at:.26,vd:.5})]),
 horn:range(48,72,6).map(m=>[m,()=>horn(m)]),
 ocarina:range(72,88,8).map(m=>[m,()=>ocarina(m)]),
};
// kept after the drums, so the recordings that were there already stay as they were
const WINDS={
 flute:range(60,90,6).map(m=>[m,()=>flute(m)]),
 panpipe:range(60,84,6).map(m=>[m,()=>panpipe(m)]),
 trumpet:range(57,81,6).map(m=>[m,()=>trumpet(m)]),
 bassoon:range(38,68,6).map(m=>[m,()=>bassoon(m)]),
 bells:range(74,102,7).map(m=>[m,()=>room(modes(m,1.3,[[1,1,1.5],[2.76,.22,.35],[5.4,.09,.12],[1,.2,1.1,.9]],{knock:.18,kf:4200,kd:.004}),.3)]),
 ocarina:[[64,()=>ocarina(64)]],
};
const DRUMS={
 dum:()=>room(mix(skin(82,.75,{knock:.25,kf:300,kd:.02}),scale(modes(33,.5,[[1.55,1,.12]],{}),.5)),.2),            // the frame drum's middle
 tak:()=>room(skin(265,.35,{knock:1.1,kf:2300,kd:.012}),.26),                                                       // and its rim, with the fingers
 ka:()=>room(scale(skin(340,.22,{knock:.9,kf:3000,kd:.008}),.7),.26),
 tom:()=>room(skin(118,.7,{knock:.5,kf:500,kd:.02}),.24),
 far:()=>room(mix(skin(58,1.1,{knock:.1,kf:160,kd:.03}),scale(burst(.5,.004,.09,'lp',190,.7),.8)),.4,1),               // a big drum a long way off
 seed:()=>room(burst(.16,.022,.03,'bp',5200,.9),.12),                                                                // a shaker, forward
 seed2:()=>room(burst(.12,.014,.018,'bp',6400,1),.12),                                                               // and back
 jingle:()=>room(modes(100,.45,[[1,.4,.2],[1.37,.5,.28],[1.83,.45,.24],[2.41,.4,.18],[2.77,.3,.14]],{knock:1.2,kf:7000,kd:.03}),.2),
 block:()=>room(modes(79,.2,[[1,1,.07],[2.76,.4,.035],[4.9,.2,.02]],{knock:.7,kf:1900,kd:.004}),.24),                  // wood on wood
 shush:()=>{const n=.36*HR|0,y=new Float64Array(n);for(let i=0;i<n;i++){const t=i/HR;y[i]=nz()*(t<.02?t/.02:Math.exp(-(t-.02)/.07))}const a=biquad(biquad(Float64Array.from(y),'bp',hz(84),12),'bp',hz(84),5),b=biquad(y,'bp',hz(96),9);return room(half(a.map((v,i)=>v+.25*b[i])),.2)},
 clock:()=>{const n=.16*HR|0,y=new Float64Array(n),h=(at,d,f,q,g,type='hp')=>{const k=new Float64Array(n);for(let i=at*HR|0;i<n;i++)k[i]=nz()*Math.exp(-(i/HR-at)/d);biquad(k,type,f,q);for(let i=0;i<n;i++)y[i]+=k[i]*g};h(0,.003,3200,.7,1);h(.001,.013,1350,3.5,1.6,'bp');h(.028,.002,4200,.8,.36);h(.029,.007,2100,4,.5,'bp');for(let i=0;i<n;i++){const t=i/HR;y[i]+=.55*Math.sin(TAU*(70*t+110*.017*(1-Math.exp(-t/.017))))*Math.exp(-t/.02)}return half(y)},
};
const DR={dum:45,tak:60,ka:60,tom:50,far:36,seed:60,seed2:60,jingle:60,block:79,shush:84,clock:60};
// ---- all of it, evened out and laid end to end behind a click that says where it starts
const tape=[],map={};let at=Math.round(.25*SR);const gap=Math.round(.05*SR);
const lay=(name,m,y,loop)=>{let pk=0,e=0;const w=Math.min(y.length,Math.round(.25*SR));for(let i=0;i<y.length;i++)pk=Math.max(pk,Math.abs(y[i]));for(let i=0;i<w;i++)e+=y[i]*y[i];const rms=Math.sqrt(e/w),k=Math.min(.9/pk,(loop?.2:.17)/rms);
 const o=new Float32Array(y.length);const fd=loop?0:Math.round(.25*y.length);for(let i=0;i<y.length;i++)o[i]=y[i]*k*(i>=y.length-fd?.5+.5*Math.cos(Math.PI*(i-(y.length-fd))/fd):1);tape.push([at,o]);
 (map[name]??=[]).push([DR[name]?m:+(m+off(o,m,loop)).toFixed(2),+(at/SR).toFixed(5),+(y.length/SR).toFixed(4),...(loop?[+loop[0].toFixed(6),+loop[1].toFixed(6)]:[])]);at+=o.length+gap};
// how far a recording rings from its own pitch, in half steps: how fast its first partial's phase turns against a pure
// tone's. Written into its root, so the player tunes it and no string sounds flat
const off=(o,m,loop)=>{const f=hz(m),a=Math.round((loop?loop[0]*.9:.06)*SR),W=Math.min(SR*.35,o.length*.6)|0,H=Math.round(SR*.02);
 const ph=k0=>{let r=0,i=0;for(let k=0;k<W;k++){const w=.5-.5*Math.cos(2*Math.PI*k/W),v=(o[a+k0+k]||0)*w,p=2*Math.PI*f*(k0+k)/SR;r+=v*Math.cos(p);i-=v*Math.sin(p)}return Math.atan2(i,r)};
 let d=ph(H)-ph(0);d-=2*Math.PI*Math.round(d/(2*Math.PI));const c=12*Math.log2(1+d/(2*Math.PI)*SR/H/f);return Math.abs(c)<.35?c:0};
const only=process.argv[2];
for(const [n,l] of Object.entries(BAND))for(const [m,f] of l){const r=f();r.y?lay(n,m,r.y,[r.ls,r.le]):lay(n,m,r)}
for(const [n,f] of Object.entries(DRUMS))lay(n,DR[n],f());
for(const [n,l] of Object.entries(WINDS))for(const [m,f] of l){const r=f();r.y?lay(n,m,r.y,[r.ls,r.le]):lay(n,m,r)}
const all=new Float32Array(at+SR*.1|0);all[Math.round(.1*SR)]=.95;all[Math.round(.1*SR)+1]=-.95;for(const [o,x] of tape)all.set(x,o);
const wav=path.join(os.tmpdir(),'rq-band.f32');fs.writeFileSync(wav,Buffer.from(all.buffer));fs.mkdirSync(OUT,{recursive:true});
execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',SR,'-ac','1','-i',wav,'-codec:a','libmp3lame','-b:a','72k',OUT+'band.mp3']);
fs.writeFileSync(OUT+'band.js',`// Where each recorded note is on band.mp3, in seconds after its click: [pitch, from, length, loop from, loop to]. Made by\n// scripts/red-queen/music/instruments.mjs\nexport const CLICK=.1;\nexport const BAND=${JSON.stringify(map)};\n`);
if(only==='wav')fs.writeFileSync(process.argv[3],Buffer.from(all.buffer));
console.log((at/SR).toFixed(1)+' s of tape,',(fs.statSync(OUT+'band.mp3').size/1024|0)+' KB,',Object.entries(map).map(([k,v])=>k+' '+v.length).join(', '));
