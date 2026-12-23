// Takes the finished pieces out of the live scene for loop.py (positions, normals, UVs, what each part is), through the
// hook three.js offers its developer tools. eva05 must be built and served first:
//   node scripts/red-queen/blender/loop-dump.mjs <url> <dump.json>
import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:300,height:500}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.addInitScript(()=>{const t=new EventTarget();window.__obs=[];t.addEventListener('observe',e=>window.__obs.push(e.detail));window.__THREE_DEVTOOLS__=t});
await pg.goto(process.argv[2]);await pg.waitForFunction(()=>window.__rqStudio,null,{timeout:80000});await pg.waitForTimeout(500);
const r=await pg.evaluate(()=>{const enc=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
 const f=(at,n)=>{const o=new Float32Array(at.count*n);for(let i=0;i<at.count;i++)for(let k=0;k<n;k++)o[i*n+k]=at.getComponent(i,k);return enc(o)};
 const out=[];for(const s of window.__obs.filter(x=>x.isScene))for(const o of s.children){const ms=[];o.updateWorldMatrix?.(true,true);const inv=o.matrixWorld.clone().invert();o.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.normal)return;const g=m.geometry;ms.push({ud:m.userData,color:m.material.color?.toArray(),n:g.attributes.position.count,pos:f(g.attributes.position,3),nor:f(g.attributes.normal,3),uv:g.attributes.uv?f(g.attributes.uv,2):null,idx:g.index?enc(new Uint32Array(g.index.array)):null,mat:inv.clone().multiply(m.matrixWorld).toArray(),map:m.material.map?.image?.currentSrc||m.material.map?.image?.src||null})});if(ms.length)out.push({type:o.type,p:o.position.toArray(),ms})}return out});
fs.writeFileSync(process.argv[3],JSON.stringify(r));
r.forEach((o,i)=>console.log(i,o.type,o.p.map(v=>v.toFixed(2)).join(),o.ms.slice(0,6).map(m=>`${m.n}v${m.idx?'i':''}${m.uv?'u':''} ${JSON.stringify(m.ud)} ${m.color?.map(v=>v.toFixed(3))} ${String(m.map).split('/').pop().slice(0,30)}`).join(' | ')));await b.close();
