// The painted look, as one material: a Lambert whose light is thrown away and painted again. Two flat tones with one
// hard edge between them, the edge broken by brush strokes; the dark tone is the colour times a tint, never grey; a
// hot rim where the low sun catches the outline; and mist by distance, warmer toward the sun.
import * as THREE from "three";
import { C } from "./palette.js";

const col = (h) => new THREE.Color(h);
export const U = {
  uFace: { value: new THREE.Matrix4() }, // the world to her face: inside the unit ball no hair is drawn
  uBrush: { value: null }, uSunC: { value: col(C.sun) }, uShadeC: { value: col(C.shade) }, uRimC: { value: col(C.rim) },
  uBounceC: { value: col(C.bounce) }, uMistC: { value: col(C.mist) }, uMistSunC: { value: col(C.mistSun) }, uMistLowC: { value: col(C.mistLow) },
  uLag: { value: new THREE.Vector3() }, uPuff: { value: 0 }, uTime: { value: 0 },
};

function brushTexture() {
  const s = 256, c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d");
  g.fillStyle = "gray";
  g.fillRect(0, 0, s, s);
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.lineCap = "butt";
  for (let i = 0; i < 520; i++) {
    const x = r() * s, y = r() * s, a = -0.5 + (r() - 0.5) * 0.9, l = 14 + r() * 46;
    g.strokeStyle = r() > 0.5 ? "white" : "black";
    g.globalAlpha = 0.05 + r() * 0.16;
    g.lineWidth = 2 + r() * 9;
    for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Hair: the sculpt wears a few thin copies of itself, each a little further out and combed down, and each keeps only the strands
// long enough to reach it. A full soft mass with a ragged edge, still one shape that bends with its chains.
function comb(s, { h, len = .03 }) {
  Object.assign(s.uniforms, { uH: { value: h }, uLen: { value: len }, uFace: U.uFace });
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uH, uLen; uniform mat4 uFace; varying vec3 vFace;").replace("#include <skinning_vertex>", "#include <skinning_vertex>\n vFace = (uFace * modelMatrix * vec4(transformed, 1.)).xyz;").replace("#include <begin_vertex>", `#include <begin_vertex>
    { float k = uLen * (1. - smoothstep(1.32, 1.40, position.y)); vec3 dn = vec3(position.x * .9, -1., -.45); dn -= normal * dot(dn, normal); transformed += (normal * uH + dn * uH * uH * 1.5) * k; }`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
    uniform float uH, uLen; varying vec3 vFace;
    float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }`)
    .replace("#include <color_fragment>", `
    float an = atan(vPo.x, .03 - vPo.z), wv = sin(vPo.y * 26. + an * 3.) * .10 + sin(vPo.y * 11. - an * 2.) * .14; vec2 st = vec2(an + wv, vPo.y);
    float fine = vn(st * vec2(150., 26.)), mid = vn(st * vec2(46., 11.) + 7.), lock = vn(st * vec2(9., 5.) + 3.);
    float tall = fine * .62 + mid * .42 + lock * .22; if (dot(vFace, vFace) < 1. || (uH > 0. && tall + (h21(gl_FragCoord.xy * .37 + uH * 41.) - .5) * .20 < .16 + uH * .84)) discard;
    vec3 hc = mix(vec3(.085, .026, .012), vec3(.31, .108, .042), clamp(.26 + uH * .40 + (mid - .5) * .42 + (lock - .5) * .30 + (fine - .5) * .36, 0., 1.)); hc = mix(hc, vec3(.50, .205, .080), smoothstep(.70, 1.05, fine * .3 + mid * .3 + uH * .55)); diffuseColor.rgb *= hc;`);
}

export function paint({ color = 0xffffff, map = null, vertexColors = false, side = THREE.FrontSide, rim = 1, brush = 1, scale = 1, soft = false, sway = false, glow = 0, her = false, edge = .035, tri = 0, shine = 0, dark = 1, fade = false, warm = 0, fur = null } = {}) {
  U.uBrush.value ??= brushTexture();
  const m = new THREE.MeshLambertMaterial({ color, map, vertexColors, side });
  if (fade) m.fade = { value: 0 }; // 0 whole, 1 gone: it thins out grain by grain
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uRimK: { value: rim }, uBrushK: { value: brush }, uBrushS: { value: scale }, uGlow: { value: glow }, uEdge: { value: edge }, uShine: { value: shine }, uDark: { value: dark }, uWarm: { value: warm } });
    if (fur) comb(s, fur);
    if (fade) { s.uniforms.uFade = m.fade; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uFade;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (uFade > 0. && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) < uFade) discard;"); }
    if (tri) { // stone: its painting is laid on by place in the world, so no block needs a map of its own
      s.uniforms.uTri = { value: tri.map }; s.uniforms.uTriS = { value: 1 / tri.size };
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uTri; uniform float uTriS;").replace("#include <color_fragment>", `#include <color_fragment>
        { vec3 tw = pow(abs(normalize(cross(dFdx(vPw), dFdy(vPw)))), vec3(6.)); tw /= tw.x + tw.y + tw.z; vec3 tp = vPw * uTriS; diffuseColor.rgb *= texture2D(uTri, vec2(tp.z, tp.y)).rgb * tw.x + texture2D(uTri, vec2(tp.x, -tp.z)).rgb * tw.y + texture2D(uTri, tp.xy).rgb * tw.z; }`);
    }
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        varying vec3 vPw; varying vec3 vPo; varying vec3 vNo; uniform vec3 uLag; uniform float uPuff; uniform float uTime;
        ${soft ? "attribute float aSoft;" : ""}`)
      .replace("#include <skinning_vertex>", `#include <skinning_vertex>
        ${soft ? "transformed += uLag * aSoft + normalize(transformedNormal * mat3(viewMatrix)) * uPuff * aSoft;" : ""}
        ${sway ? "transformed.x += sin(uTime * 1.3 + instanceMatrix[3].x * 2.1 + instanceMatrix[3].z) * .05 * position.y * position.y * 8.;" : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        vPo = position; vNo = normal;
        #ifdef USE_INSTANCING
          vPw = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vPo = vPw;
        #else
          vPw = (modelMatrix * vec4(transformed, 1.)).xyz;
        #endif`);
    if (her) { // her skin: the painted sheet where it was seen, plain colour elsewhere (alpha says which); and she blinks
      s.uniforms.uBlink = her;
      s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "").replace("#include <common>", "#include <common>\nuniform float uBlink;").replace("#include <color_fragment>", `
        vec4 pic = texture2D(map, vMapUv); vec2 px = vMapUv * 2048. - vec2(0., 1580.);
        if (px.y > 2. && px.x < 468. && uBlink > .01) { vec2 e = (px - vec2(px.x < 234. ? 132. : 328., 222.)) / vec2(px.x < 234. ? 66. : 66., 56.); float r = dot(e, e);
          float lid = mix(-1.05, .62, uBlink) - e.x * e.x * .35; if (r < 1.) { vec3 sk = vec3(.80, .47, .335) * (1. - .16 * smoothstep(.2, 1., r)); pic.rgb = mix(pic.rgb, sk, smoothstep(.02, -.02, e.y - lid)); pic.rgb = mix(pic.rgb, vec3(.03, .015, .01), smoothstep(.13, .07, abs(e.y - lid)) * smoothstep(1., .86, r)); } }
        diffuseColor.rgb = mix(pow(vColor.rgb, vec3(2.2)), pic.rgb, vColor.a);`);
    }
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vPw; varying vec3 vPo; varying vec3 vNo;
        uniform sampler2D uBrush; uniform vec3 uSunC, uShadeC, uRimC, uBounceC, uMistC, uMistSunC, uMistLowC;
        uniform float uRimK, uBrushK, uBrushS, uGlow, uEdge, uShine, uDark, uWarm;`)
      .replace("#include <opaque_fragment>", `
        vec3 L = directionalLights[0].direction;
        vec3 V = normalize(vViewPosition);
        vec3 w = pow(abs(normalize(vNo)), vec3(4.)); w /= w.x + w.y + w.z;
        vec3 q = vPo * uBrushS;
        float b = (texture2D(uBrush, q.zy).r * w.x + texture2D(uBrush, q.xz).r * w.y + texture2D(uBrush, q.xy).r * w.z - .5) * uBrushK;
        float sh = 1.;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          if (receiveShadow) {
            DirectionalLightShadow ds = directionalLightShadows[0];
            sh = getShadow(directionalShadowMap[0], ds.shadowMapSize, ds.shadowBias, ds.shadowRadius, vDirectionalShadowCoord[0]);
          }
        #endif
        float face = dot(normal, L) - .08 + b * .55, lit = smoothstep(-uEdge, uEdge, face) * smoothstep(.35 - .3 * uWarm, .65 + .3 * uWarm, sh + b * .5);
        vec3 base = diffuseColor.rgb * (1. + b * .28);
        vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        float down = clamp(-dot(normal, up) * .5 + .5, 0., 1.);
        vec3 dark = base * mix(uShadeC * 1.02, vec3(.40, .33, .43), uWarm) * uDark + base * uBounceC * down * down * .28;
        vec3 paintC = mix(dark, base * uSunC * 1.12, lit);
        paintC += base * vec3(.34, .09, .02) * uWarm * lit * (1. - lit) * 4.; // where light turns to shade on her it goes through warm red, as skin and cloth do
        float fr = pow(1. - clamp(dot(normal, V), 0., 1.), 2.2);
        float back = smoothstep(-.35, .55, dot(normal, normalize(L + up * .35)));
        float r = smoothstep(.30, .42, fr * back + b * .22) * uRimK;
        paintC = mix(paintC, uRimC * 1.15, clamp(r, 0., 1.) * .92);
        if (uShine > 0.) { vec3 hv = normalize(L + V); float sp = pow(max(dot(normal, hv), 0.), 46.); float sky = smoothstep(.55, 1., dot(reflect(-V, normal), up)); paintC += uSunC * smoothstep(.35, .55, sp + b * .12) * uShine * sh + vec3(.62, .74, 1.) * sky * uShine * .16; }
        paintC += diffuseColor.rgb * uGlow;
        float dist = length(vViewPosition);
        float f = 1. - exp(-pow(max(dist - 3., 0.) * .042, 1.5));
        f = clamp(f + (1. - smoothstep(0., 2.2, vPw.y)) * smoothstep(8., 26., dist) * .3, 0., .97);
        float toSun = pow(clamp(dot(-V, L), 0., 1.), 5.);
        vec3 mist = mix(mix(uMistLowC, uMistC, smoothstep(-1., 7., vPw.y)), uMistSunC, clamp(toSun * 1.3, 0., 1.));
        outgoingLight = mix(paintC, mist, f);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `paint${soft ? 1 : 0}${sway ? 1 : 0}${her ? 1 : 0}${tri ? 1 : 0}${fade ? 1 : 0}${fur ? 1 : 0}`;
  return m;
}
