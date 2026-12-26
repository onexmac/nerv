// The village band: node scripts/red-queen/music/instruments.mjs <samples dir>
// Marcos, 25 Dec: "Ugh still to many strings it sounds cheap". Until then every instrument was modelled in here, by sums;
// now each is a real one, recorded: MuseScore General's players (MIT, songs/LICENSE.txt), a few notes of each, laid end to
// end on one file, songs/band.mp3, with songs/band.js to say where each note is. The phone plays them back, bent a tone or
// two to their pitch, in one room (sound.js). No strings but the cello, which is the rook.
// The samples dir holds two npm packages, unpacked, never installed in the app: @jean-is/sounds (as jean/package) and
// spessasynth_core (in node_modules), which opens them.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const FROM=path.resolve(process.argv[2]??'samples'),{SpessaSynthProcessor,SoundBankLoader}=await import(path.join(FROM,'node_modules/spessasynth_core/dist/index.js'));
const SR=32000,OS=2,HR=SR*OS,OUT=new URL('../../../public/kit/red-queen/songs/',import.meta.url).pathname,TAU=2*Math.PI;
const hz=m=>440*2**((m-69)/12);let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},nz=()=>rnd()*2-1;
// ---- filters
function biquad(x,type,f,q,gain=0,sr=HR){const w=2*Math.PI*Math.min(f,sr*.48)/sr,c=Math.cos(w),a=Math.sin(w)/(2*q),A=10**(gain/40);let b0,b1,b2,a0,a1,a2;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='hp'){b0=(1+c)/2;b1=-1-c;b2=b0;a0=1+a;a1=-2*c;a2=1-a}else if(type==='bp'){b0=a;b1=0;b2=-a;a0=1+a;a1=-2*c;a2=1-a}else{b0=1+a*A;b1=-2*c;b2=1-a*A;a0=1+a/A;a1=-2*c;a2=1-a/A}
 let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}return x}
const half=x=>{biquad(x,'lp',SR*.44,.54);biquad(x,'lp',SR*.44,1.31);const y=new Float64Array(x.length/OS|0);for(let i=0;i<y.length;i++)y[i]=x[i*OS];return y};
// a small wooden room: eight delays feeding each other, dark
function room(x,wet=.2,t60=.7){const D=[1031,1153,1277,1409,1523,1637,1759,1873].map(d=>Math.round(d*SR/44100)),L=D.map(d=>new Float64Array(d)),p=D.map(()=>0),lp=D.map(()=>0),g=D.map(d=>10**(-3*d/SR/t60)),y=new Float64Array(x.length),pre=Math.round(.009*SR);
 for(let i=0;i<x.length;i++){let s=0;const o=L.map((l,k)=>l[p[k]]);for(const v of o)s+=v;s*=.25;const v=i>=pre?x[i-pre]:0;for(let k=0;k<8;k++){lp[k]+=(o[k]-s-lp[k])*.55;L[k][p[k]]=v+lp[k]*g[k];p[k]=(p[k]+1)%D[k]}let r=0;for(let k=0;k<8;k++)r+=(k&1?-1:1)*o[k];y[i]=x[i]+r*wet}return y}
// ---- struck things: their partials, each dying at its own pace, and the knock
function modes(m,sec,parts,{knock=0,kf=1800,kd=.012,att=.0015}={}){const f=hz(m),n=sec*HR|0,y=new Float64Array(n);for(const [r,a,d,dt=0] of parts){const w=2*Math.PI*(f*r+dt)/HR;if(f*r>HR*.22)continue;const ph=rnd()*.4;for(let i=0;i<n;i++)y[i]+=a*Math.sin(w*i+ph)*Math.exp(-6.9*i/HR/d)}
 for(let i=0;i<att*HR;i++)y[i]*=i/(att*HR);if(knock){const k=new Float64Array(kd*6*HR|0).map((_,i)=>nz()*Math.exp(-i/HR/kd));biquad(k,'bp',kf,.9);for(let i=0;i<k.length&&i<n;i++)y[i]+=k[i]*knock}return half(y)}
// ---- a player: one instrument of the bank, one note at a time
const J=path.join(FROM,'jean/package/'),IDX=JSON.parse(fs.readFileSync(J+'sounds.json'));
async function player(prog){const drums=prog==='drums',ch=drums?9:0,b=fs.readFileSync(J+IDX.files[drums?IDX.drums:IDX.programs[prog]].path);
 return async(m,vel,hold,sec)=>{const s=new SpessaSynthProcessor(HR,{eventsEnabled:false});await s.ready;s.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),'m');if(!drums)s.programChange(ch,prog);s.controllerChange(ch,91,0);s.controllerChange(ch,93,0);
  s.noteOn(ch,m,vel);const n=Math.ceil(sec*HR/128)*128,y=new Float64Array(n),off=Math.round(hold*HR/128)*128;for(let i=0;i<n;i+=128){if(i===off)s.noteOff(ch,m);const l=new Float32Array(128),r=new Float32Array(128);s.process(l,r);for(let k=0;k<128;k++)y[i+k]=(l[k]+r[k])/2}
  const h=half(y);let pk=0;for(const v of h)pk=Math.max(pk,Math.abs(v));let a=0;while(Math.abs(h[a])<pk*.02)a++;return h.subarray(Math.max(0,a-Math.round(.004*SR))).map(v=>v/pk)}}
// a held note: its attack, then the stretch of it that comes round to itself best, its end crossed into what came before its start
function round(y){const W=Math.round(.07*SR),X=Math.round(.14*SR);let best=null;
 // every length there is, not only whole turns of the written pitch: a real player is a hair off it, and breathes
 const try1=(A,L,st)=>{let ab=0,aa=0,bb=0;for(let i=-W;i<W;i+=st){const a=y[A+i],b=y[A+L+i];ab+=a*b;aa+=a*a;bb+=b*b}return ab/Math.sqrt(aa*bb)-Math.abs(Math.log(aa/bb))*.15};
 for(const a of [.42,.5,.58,.66,.74]){const A=Math.round(a*SR);let b=null;for(let L=Math.round(.62*SR);L<1.3*SR;L+=2){const r=try1(A,L,9);if(!b||r>b.r)b={r,A,L}}
  for(let L=b.L-3;L<=b.L+3;L++){const r=try1(A,L,2);if(!best||r>best.r)best={r,A,L}}}
 const {A,L,r}=best,out=new Float64Array(A+L+Math.round(.03*SR));for(let i=0;i<out.length;i++){const k=Math.min(1,Math.max(0,(i-(A+L-X))/X));out[i]=y[i]*(1-k)+y[i-L<0?0:i-L]*k}
 return{y:out,ls:A/SR,le:(A+L)/SR,r}}
const range=(a,b,s)=>{const r=[];for(let m=a;m<=b;m+=s)r.push(m);return r};
// name: [program, lowest, highest, step, how hard, held | how long it rings]
const HELD={flute:[73,62,90,7,78],recorder:[74,62,90,7,80],ocarina:[79,62,90,7,80],panpipe:[75,60,88,7,80],oboe:[68,60,88,7,70],clarinet:[71,52,87,7,74],bassoon:[70,36,71,7,78],trumpet:[56,57,85,7,62],horn:[60,45,73,7,66],accordion:[21,57,85,7,74],cello:[42,38,66,7,76]};
const STRUCK={piano:[0,33,89,7,62,1.9],box:[10,72,100,7,86,1.5],celesta:[8,60,95,7,80,1.4],bells:[9,74,102,7,70,1.4],vibes:[11,53,88,7,74,1.8],marimba:[12,45,94,7,84,.9],kalimba:[108,60,95,7,84,1.1]};
const KIT={dum:[64,92,.6],tak:[63,84,.45],ka:[62,84,.3],tom:[61,88,.5],seed:[82,84,.2],seed2:[70,80,.16],jingle:[54,72,.35],tri:[81,64,1.1],wood:[76,72,.22],wood2:[77,72,.22],clave:[75,62,.22]};
const OWN={
 shush:()=>{const n=.36*HR|0,y=new Float64Array(n);for(let i=0;i<n;i++){const t=i/HR;y[i]=nz()*(t<.02?t/.02:Math.exp(-(t-.02)/.07))}const a=biquad(biquad(Float64Array.from(y),'bp',hz(84),12),'bp',hz(84),5),b=biquad(y,'bp',hz(96),9);return room(half(a.map((v,i)=>v+.25*b[i])),.2)},
 clock:()=>{const n=.16*HR|0,y=new Float64Array(n),h=(at,d,f,q,g,type='hp')=>{const k=new Float64Array(n);for(let i=at*HR|0;i<n;i++)k[i]=nz()*Math.exp(-(i/HR-at)/d);biquad(k,type,f,q);for(let i=0;i<n;i++)y[i]+=k[i]*g};h(0,.003,3200,.7,1);h(.001,.013,1350,3.5,1.6,'bp');h(.028,.002,4200,.8,.36);h(.029,.007,2100,4,.5,'bp');for(let i=0;i<n;i++){const t=i/HR;y[i]+=.55*Math.sin(TAU*(70*t+110*.017*(1-Math.exp(-t/.017))))*Math.exp(-t/.02)}return half(y)},
 block:()=>room(modes(79,.2,[[1,1,.07],[2.76,.4,.035],[4.9,.2,.02]],{knock:.7,kf:1900,kd:.004}),.24),                  // wood on wood
};
const DR={dum:45,tak:60,ka:60,tom:50,far:48,seed:60,seed2:60,jingle:60,tri:81,wood:76,wood2:77,clave:75,block:79,shush:84,clock:60};
// ---- all of it, evened out and laid end to end behind a click that says where it starts
const tape=[],map={};let at=Math.round(.25*SR);const gap=Math.round(.05*SR);
const lay=(name,m,y,loop)=>{let pk=0,e=0;const a=loop?Math.round(.12*SR):0,w=Math.min(y.length-a,Math.round(.25*SR));for(let i=0;i<y.length;i++)pk=Math.max(pk,Math.abs(y[i]));for(let i=a;i<a+w;i++)e+=y[i]*y[i];const rms=Math.sqrt(e/w),k=Math.min(.9/pk,(loop?.2:.17)/rms);
 const o=new Float32Array(y.length),fd=loop?0:Math.round(.3*y.length);for(let i=0;i<y.length;i++)o[i]=y[i]*k*(i>=y.length-fd?.5+.5*Math.cos(Math.PI*(i-(y.length-fd))/fd):1);tape.push([at,o]);
 (map[name]??=[]).push([DR[name]?m:+(m+(name==='accordion'?0:off(o,m,loop))).toFixed(2),+(at/SR).toFixed(5),+(y.length/SR).toFixed(4),...(loop?[+loop[0].toFixed(6),+loop[1].toFixed(6)]:[])]);at+=o.length+gap};
// how far a recording rings from its own pitch, in half steps: how fast its first partial's phase turns against a pure
// tone's. Written into its root, so the player tunes it and no string sounds flat
const off=(o,m,loop)=>{const f=hz(m),a=Math.round((loop?loop[0]*.9:.06)*SR),W=Math.min(SR*.35,o.length*.6)|0,H=Math.round(SR*.02);
 const ph=k0=>{let r=0,i=0;for(let k=0;k<W;k++){const w=.5-.5*Math.cos(2*Math.PI*k/W),v=(o[a+k0+k]||0)*w,p=2*Math.PI*f*(k0+k)/SR;r+=v*Math.cos(p);i-=v*Math.sin(p)}return Math.atan2(i,r)};
 let d=ph(H)-ph(0);d-=2*Math.PI*Math.round(d/(2*Math.PI));const c=12*Math.log2(1+d/(2*Math.PI)*SR/H/f);return Math.abs(c)<.35?c:0};
const seams=[];
for(const [n,[p,a,b,st,v]] of Object.entries(HELD)){const play=await player(p);for(const m of range(a,b,st)){const r=round(await play(m,v,2.4,2.4));seams.push([n,m,r.r]);lay(n,m,r.y,[r.ls,r.le])}}
for(const [n,[p,a,b,st,v,sec]] of Object.entries(STRUCK)){const play=await player(p);for(const m of range(a,b,st))lay(n,m,await play(m,v,sec,sec))}
{const play=await player('drums');for(const [n,[m,v,sec]] of Object.entries(KIT))lay(n,DR[n],await play(m,v,sec,sec))}
lay('far',48,await(await player(116))(48,70,1.2,1.2));for(const [n,f] of Object.entries(OWN))lay(n,DR[n],f());
const all=new Float32Array(at+SR*.1|0);all[Math.round(.1*SR)]=.95;all[Math.round(.1*SR)+1]=-.95;for(const [o,x] of tape)all.set(x,o);
const wav=path.join(os.tmpdir(),'rq-band.f32');fs.writeFileSync(wav,Buffer.from(all.buffer));fs.mkdirSync(OUT,{recursive:true});
execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',SR,'-ac','1','-i',wav,'-codec:a','libmp3lame','-b:a','80k',OUT+'band.mp3']);
fs.writeFileSync(OUT+'band.js',`// Where each recorded note is on band.mp3, in seconds after its click: [pitch, from, length, loop from, loop to]. Made by\n// scripts/red-queen/music/instruments.mjs\nexport const CLICK=.1;\nexport const BAND=${JSON.stringify(map)};\n`);
if(process.argv[3])fs.writeFileSync(process.argv[3],Buffer.from(all.buffer));
console.log((at/SR).toFixed(1)+' s of tape,',(fs.statSync(OUT+'band.mp3').size/1024|0)+' KB; loops that come round worst:',seams.sort((a,b)=>a[2]-b[2]).slice(0,8).map(([n,m,r])=>n+' '+m+' '+r.toFixed(3)).join(', '));
