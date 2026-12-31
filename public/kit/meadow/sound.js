// The sound of the meadow. No recordings: every call is worked out here once, kept, and played from its own place in the field.
window.SOUND=(o)=>{const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return null;
const PI=Math.PI, mix=(a,b,t)=>a+(b-a)*t, r=(a=1,b=0)=>b+Math.random()*(a-b), pick=a=>a[Math.random()*a.length|0], ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// how much of each is heard in each of the ten lights
//          dawn clear pock rain dusty gold dusk nrain fire moon
const MIX={cricket:[ 0,  0,  0,   0,  0,   0, .15, .10,  1,  .9],
           suzu:   [.6,  0,  0,   0, .55, .15, 1,  0,    0,   0],
           higu:   [.8,  0,  0,   0, .7,  .4,  1,  0,    0,   0],
           owl:    [ 0,  0,  0,   0,  0,   0,  0,  0,    1,   1],
           rain:   [ 0,  0,  0,   1,  0,   0,  0,  1,    0,   0],
           wind:   [.5, .7, .8,  .5, .7,  .5, .4, .4,   .25, .35],
           thunder:[ 0,  0,  0,   0,  0,   0,  0,  1,    0,   0],
           spark:  [.5, .25,.3,  .3, .4,  .5,  1, .35,   .9,  .6],
           tune:   [.9, .9, .8,  .7, .8,   1, .95, .7,  .75, .8]};
const at=(k,d)=>{const a=MIX[k],i=Math.max(0,Math.min(8,Math.floor(d)));return mix(a[i],a[i+1],Math.max(0,Math.min(1,d-i)))};
const build=c=>{const sr=c.sampleRate, buf=(s,f,ch=1)=>{const n=Math.ceil(s*sr),b=c.createBuffer(ch,n,sr);for(let k=0;k<ch;k++){const a=b.getChannelData(k);f(a,n,k)}return b};
 const node=(k,p={})=>{const n=c['create'+k]();for(const q in p)n[q].value!==undefined?n[q].value=p[q]:n[q]=p[q];return n};
 const out=c.createGain(), lim=node('DynamicsCompressor',{threshold:-14,ratio:5,attack:.01,release:.3}); out.gain.value=0; out.connect(lim); lim.connect(c.destination);
 // the valley: a long soft echo
 const hall=c.createConvolver(); hall.buffer=buf(4.6,(a,n)=>{let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*mix(.55,.06,Math.sqrt(t));a[i]=l*Math.pow(1-t,3.2)*ss(0,.012,t)}},2); const wet=c.createGain(); wet.gain.value=.9; hall.connect(wet); wet.connect(out);
 const bus={}; for(const k in MIX){bus[k]=c.createGain(); bus[k].gain.value=0; bus[k].connect(out)}
 const send={}; for(const [k,v] of Object.entries({cricket:.25,suzu:.55,higu:1.1,owl:1.7,spark:1.2,tune:.65,thunder:.8})){send[k]=c.createGain(); send[k].gain.value=v; bus[k].connect(send[k]); send[k].connect(hall)}
 // --- the calls
 const tone=(s,f)=>buf(s,(a,n)=>{let ph=0;for(let i=0;i<n;i++){const t=i/sr,[hz,am,h2=0]=f(t);ph+=2*PI*hz/sr;a[i]=am*(Math.sin(ph)+h2*Math.sin(ph*2))}});
 const bump=(t,a,b,at_=.3)=>{const x=(t-a)/(b-a);return x<=0||x>=1?0:x<at_?Math.sin(x/at_*PI/2):Math.pow(Math.cos((x-at_)/(1-at_)*PI/2),1.4)};
 const crick=[4180,4420,4680].map((hz,k)=>tone(.17+.04*k,t=>{let e=0;for(let j=0;j<3+(k>1);j++)e+=bump(t,.004+j*.042,.030+j*.042);return [hz-260*(t%.042)*6,e*.8,.05]}));
 // suzumushi, the bell cricket: riiin, riiin
 const suzu=[4050,4300].map(hz=>tone(1.05,t=>[hz+18*Math.sin(t*40),bump(t,0,1.04,.45)*(.55+.45*Math.sin(2*PI*27*t))*.7,.03]));
 // higurashi, the evening cicada: kana-kana-kana, climbing a little, then slowing and falling away
 const higu=[1,.94].map(q=>{const P=[];let t=0;for(let j=0;j<27;j++){P.push(t);t+=mix(.108,.185,Math.pow(j/26,1.6))} const len=t+.2;return tone(len,t=>{let j=0;while(j<26&&P[j+1]<=t)j++;const x=t-P[j],w=(P[j+1]||len)-P[j],u=j/26;return [q*(mix(3900,4350,ss(0,.18,u))-520*ss(.30,1,u)-420*x/w),bump(x,0,w*.88,.22)*ss(0,.12,u+.02)*(1-.75*ss(.45,1,u))*.75,.10]})});
 // an owl, far off: two notes, a wait, then three
 const owl=[1,.9].map(q=>buf(3.6,(a,n)=>{const N=[[0,.34,352],[.44,.30,340],[1.55,.22,362],[1.86,.22,356],[2.18,.95,338]];let ph=0,l=0;for(let i=0;i<n;i++){const t=i/sr;let e=0,hz=340;for(const [s,d,f] of N)if(t>=s&&t<s+d){const x=(t-s)/d;e=Math.pow(Math.sin(PI*Math.min(1,x*1.02)),.8);hz=f*(1+.035*Math.sin(PI*x)-.02*x)*(1+.004*Math.sin(t*34))}ph+=2*PI*hz*q/sr;l+=((Math.random()*2-1)-l)*.05;a[i]=e*(Math.sin(ph)*.8+.10*Math.sin(ph*2)+l*.25)}}));
 // a small bell, and a plucked string
 const bell=tone(3.6,()=>[0,0]);{const a=bell.getChannelData(0);[[1,1,1.5],[2.0,.32,1.1],[3.01,.18,.6],[4.16,.12,.35],[6.8,.05,.16]].forEach(([m,g,d])=>{for(let i=0;i<a.length;i++){const t=i/sr;a[i]+=Math.sin(2*PI*880*m*t)*g*Math.exp(-t/d*2.2)*ss(0,.004,t)*(1-ss(3.1,3.6,t))*.45}})}
 const pluck=buf(3.2,(a,n)=>{const T=sr/220,N=Math.floor(T),d=new Float32Array(N+1);let l=0;for(let i=0;i<N;i++){l+=((Math.random()*2-1)-l)*.32;d[i]=l}let m=0;for(let i=0;i<N;i++)m+=d[i]/N;for(let i=0;i<N;i++)d[i]-=m;let p=0,pk=0;for(let i=0;i<n;i++){const q=(p+1)%N,v=d[p];a[i]=v;d[p]=(d[p]*.5+d[q]*.5)*.9965;p=q;pk=Math.max(pk,Math.abs(v))}for(let i=0;i<n;i++)a[i]=a[i]/pk*.7*(1-ss(2.6,3.2,i/sr))}), pluckHz=sr/(Math.floor(sr/220)+.5);
 const noise=buf(6,(a,n,k)=>{let l=0;for(let i=0;i<n;i++){l=.97*l+.03*(Math.random()*2-1);a[i]=l*5}const m=Math.floor(.4*sr);for(let i=0;i<m;i++){const f=i/m;a[i]=a[i]*f+a[n-m+i]*(1-f)}},2);
 const loop=(b,end)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=end;return s};
 const wl=node('BiquadFilter',{type:'bandpass',frequency:420,Q:.5}), w1=loop(noise,5.6); w1.connect(wl); wl.connect(bus.wind); w1.start();
 const rn=buf(5,(a,n,k)=>{for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*.16;for(let j=0;j<900;j++){const s=Math.random()*(n-900)|0,g=Math.random()**3*.5,f=1500+Math.random()*3500;for(let i=0;i<700;i++)a[s+i]+=g*Math.sin(2*PI*f*i/sr)*Math.exp(-i/110)}},2), rl=node('BiquadFilter',{type:'lowpass',frequency:5200}), rh=node('BiquadFilter',{type:'highpass',frequency:500}), w2=loop(rn,5); w2.connect(rl); rl.connect(rh); rh.connect(bus.rain); w2.start();
 // play a call from somewhere: az is where in the field it sits, so it moves across the ears as you turn
 const play=(b,to,t,{g=1,rate=1,az=null,pan=0,lp=0}={})=>{const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.playbackRate.value=rate;v.gain.value=g;let e=s;if(lp){const f=node('BiquadFilter',{type:'lowpass',frequency:lp});e.connect(f);e=f}e.connect(v);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.9,Math.min(.9,az==null?pan:.85*Math.sin(az+o.yaw())));v.connect(p);p.connect(bus[to])}else v.connect(bus[to]);s.start(t);return s};
 // thunder: a long strike is heard piece by piece, near end first, so it cracks and then rolls. Three of them, never played at the same speed twice
 const boom=[0,1,2].map(q=>buf(9,(a,n)=>{const P=[[.0,1,.16]];let t=.12;for(let i=0;i<9+q*2;i++){t+=r(.75,.16);P.push([t,r(1,.35)*Math.exp(-t*.36),r(.75,.28)])}let l=0,l2=0,pk=0;for(let i=0;i<n;i++){const x=i/sr,w=Math.random()*2-1;let e=0;for(const [s,g,d] of P)if(x>=s)e+=g*Math.min(1,(x-s)/.025)*Math.exp(-(x-s)/d);l+=(w-l)*.055;l2+=(l-l2)*.16;const cr=x<.5?w*.20*Math.exp(-x*11)*(.4+.6*Math.random()):0;a[i]=(l2*1.0+l*.42+cr)*e*(1-ss(7.5,9,x));pk=Math.max(pk,Math.abs(a[i]))}for(let i=0;i<n;i++)a[i]*=.9/pk})), late=[];
 // the flash is seen at once; this comes later: distance over the speed of sound. Far away the air keeps the highs for itself
 const thunder=(d,az)=>late.push({t:c.currentTime+d/343,d,az});
 // --- who lives here
 const who=[...Array(7)].map((_,i)=>({k:'cricket',b:crick[i%3],az:i*2.4+r(.6),g:.030+.075*Math.random()**2,rate:r(1.04,.96),gap:r(.62,.40),n:0,next:r(3)})).concat([0,1,2].map(i=>({k:'suzu',b:suzu[i%2],az:1+i*2.1,g:[.075,.045,.03][i],rate:r(1.03,.97),gap:1.12+i*.09,n:0,next:r(3)})),[0,1,2].map(i=>({k:'higu',b:higu[i%2],az:.5+i*2.2,g:[.10,.065,.04][i],rate:r(1.03,.97),n:0,next:1+i*4+r(3)})),[{k:'owl',b:owl[0],az:-.8,g:.060,rate:1,next:r(9,5)},{k:'owl',b:owl[1],az:2.6,g:.036,rate:1,next:r(60,34)}]);
 // --- the tune: eight slow bars over four chords, in a five-note scale, played by a bell and a string; then a rest where only the field sounds
 const beat=1.02, hz=m=>440*2**((m-69)/12), CH=[[50,57,62,66],[47,54,59,62],[43,50,59,62],[45,52,57,64]];
 const A=[[0,78,2],[2,76,1],[3,74,1],[4,71,3],[8,69,1.5],[9.5,71,.5],[10,74,2],[12,76,3.5],[16,78,2],[18,81,1],[19,78,1],[20,76,1.5],[21.5,74,.5],[22,71,2],[24,69,1],[25,71,1],[26,74,1.5],[28,74,4]], B=[[0,81,1.5],[1.5,83,.5],[2,81,2],[4,78,3],[8,76,1],[9,78,1],[10,74,2],[12,76,3],[16,71,2],[18,74,2],[20,69,3],[24,71,1],[25,74,1],[26,76,2],[28,74,4]];
 const note=(m,t,g,p)=>play(bell,'tune',t,{g,rate:hz(m)/880,pan:p,lp:4200}), str=(m,t,g,p)=>play(pluck,'tune',t,{g,rate:hz(m)/pluckHz,pan:p,lp:1700});
 const pad=(ch,t,len,g)=>ch.slice(1).forEach((m,i)=>[-.0022,.0022].forEach((d,j)=>{const s=c.createOscillator(),f=node('BiquadFilter',{type:'lowpass',frequency:620}),v=c.createGain();s.type='triangle';s.frequency.value=hz(m)*(1+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+len*.45);v.gain.linearRampToValueAtTime(0,t+len*1.25);s.connect(f);f.connect(v);v.connect(bus.tune);s.start(t);s.stop(t+len*1.3)}));
 let song=2, turn=0; const verse=t0=>{const d=o.day(),low=d>6.5?-12:0,mel=turn%2?B:A,soft=d>6.5?.8:1; for(let b=0;b<8;b++){const ch=CH[[0,1,2,3,0,1,2,0][b]],t=t0+b*4*beat;pad(ch,t,4*beat,.020);[0,1,2,3,2,1].forEach((k,i)=>{if(i&&Math.random()<.16)return;str(ch[k],t+i*beat*.66+r(.02),(i?.085:.13)*soft,-.25+.12*k)})} for(const [b,m,l] of mel){const t=t0+b*beat+r(.025);if(Math.random()<.08&&b%8)continue;note(m+low,t,(.10+.02*Math.random())*soft,.18);if(turn%4>1&&l>=2)note(m+low+12,t+beat*.5,.028,-.4)} turn++; return 32*beat};
 // sparkles: a few high notes of the same scale, falling like dust
 const PEN=[86,88,90,93,95,98,100,102]; let sp=4; const spark=(t,n=3+r(4)|0,g=.03)=>{let i=r(PEN.length-1)|0,p=r(.8,-.8),up=Math.random()<.5?1:-1;for(let j=0;j<n;j++){play(bell,'spark',t,{g:g*(1-.55*j/n),rate:hz(PEN[(i+PEN.length)%PEN.length])/880,pan:p});i+=up;p*=.8;t+=r(.17,.08)}};
 // everything due before t1 is set now; a voice that is not wanted costs nothing
 const LV={cricket:.62,suzu:.8,higu:.75,owl:.55,thunder:1,rain:.17,wind:.16,spark:.9,tune:.95};
 const run=(t,t1,snap)=>{const d=o.day(); for(const k in MIX){let v=at(k,d)*LV[k];if(k==='wind')v*=(.35+.65*Math.min(2,o.wind()))*(.7+.3*Math.sin(t*.23)+.18*Math.sin(t*.61));snap?bus[k].gain.setValueAtTime(v,t):bus[k].gain.setTargetAtTime(v,t,.7)}
  for(const w of who){if(w.next<t-1)w.next=t+r(w.k==='owl'?20:1.5); while(w.next<t1){if(at(w.k,d)>.03&&!(w.k==='owl'&&at('owl',d)<.6))play(w.b,w.k,Math.max(w.next,t),{g:w.g*r(1.1,.85),rate:w.rate,az:w.az,lp:w.k==='owl'?800:0}); w.n++;
    if(w.k==='cricket')w.next+=w.gap*r(1.05,.96)+(w.n%(18+(w.az*7|0))===0?r(5,1.5):0); else if(w.k==='suzu')w.next+=w.gap+(w.n%5===0?r(4.5,1.6):0); else if(w.k==='higu')w.next+=r(17,8); else w.next+=r(58,27)}}
  for(let i=late.length-1;i>=0;i--)if(late[i].t<t1){const q=late.splice(i,1)[0]; if(q.t>t-2)play(pick(boom),'thunder',Math.max(q.t,t),{g:.62/(1+q.d/1100),rate:r(1.12,.84),az:q.az,lp:260+4200*Math.exp(-q.d/620)})}
  if(sp<t-1)sp=t+1; while(sp<t1){if(at('spark',d)>.1)spark(sp);sp+=r(13,5)/(.35+at('spark',d))}
  if(song<t-1)song=t+1; if(song<t1){song+=verse(song);if(turn%2===0)song+=r(22,13)}};
 return {out,run,spark,thunder}};
let c=null,k=null,on=true,till=0,last=null; const vol=(v,s=.8)=>{if(k){k.out.gain.cancelScheduledValues(c.currentTime);k.out.gain.setTargetAtTime(v,c.currentTime,s)}};
const beatOn=()=>{if(!c||c.state!=='running'||!on)return; const t=c.currentTime; k.run(Math.max(t+.03,till),t+.45,!till); till=t+.45;
 const i=Math.round(o.day()); if(last!=null&&i!==last)k.spark(t+.05,6,.034); last=i};
const wake=()=>{if(!on)return; if(!c){c=new AC(); k=build(c); setInterval(beatOn,150); vol(1.9,1.6)} if(c.state!=='running')c.resume()};
for(const e of ['pointerup','touchend','click','keydown'])addEventListener(e,wake,{passive:true});
document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():on&&c.resume()});
return {build,thunder:(d,az)=>{if(k&&on&&c.state==='running')k.thunder(d,az)},toggle:()=>{on=!on; if(on){wake();vol(1.9)} else vol(0,.25); return on},state:()=>c?c.state:'none'}};
