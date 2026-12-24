// node scripts/olde/icon.cjs [grain opacity, .3] [out.png]: renders the 1024 px icon; downscale to 512 for app/(olde)/kit/olde/{apple-icon,icon}.png
const { chromium } = require('playwright');
// Olde's icon: a dark grey gradient, lit from above the middle, a fine grain coming in over its lower part (the Red Queen felt), small white OLDE at the centre
const bg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="1024" height="1024">
<defs><radialGradient id="g" cx="50%" cy="30%" r="85%"><stop offset="0" stop-color="#3a3a39"/><stop offset=".55" stop-color="#202020"/><stop offset="1" stop-color="#0c0c0c"/></radialGradient>
<linearGradient id="fm" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="m"><rect width="512" height="512" fill="url(#fm)"/></mask>
<filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".6 .6" numOctaves="2" seed="11" result="n"/>
<feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.8 0 0 0 -.7" result="d"/><feColorMatrix in="n" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 1.8 0 0 -.8" result="l"/>
<feMerge result="k"><feMergeNode in="d"/><feMergeNode in="l"/></feMerge><feComposite in="k" in2="SourceGraphic" operator="in"/></filter></defs>
<rect width="512" height="512" fill="url(#g)" id="bg"/><g mask="url(#m)" opacity="${process.argv[2] || .3}"><use href="#bg" filter="url(#f)"/></g></svg>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  await p.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Jost:wght@600&display=block" rel="stylesheet">
  <style>html,body{margin:0;width:1024px;height:1024px;background:#000;display:grid;place-items:center;position:relative}
  svg{position:absolute;inset:0}
  span{position:relative;font:600 120px/1 Jost;letter-spacing:.32em;padding-left:.32em;color:#fff;text-transform:uppercase}</style>${bg}<span>Olde</span>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => document.fonts.check("600 120px Jost")));
  await p.screenshot({ path: process.argv[3] || 'olde-icon-1024.png' }); await b.close();
})();
