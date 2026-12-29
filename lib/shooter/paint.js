// The painted look, as one material: a Lambert whose light is thrown away and painted again. Two flat tones with one
// hard edge between them, the edge broken by brush strokes; the dark tone is the colour times a tint, never grey; a
// hot rim where the low sun catches the outline; and mist by distance, warmer toward the sun.
import * as THREE from "three";
import { C } from "./palette.js";

const col = (h) => new THREE.Color(h);
export const U = {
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

export function paint({ color = 0xffffff, map = null, vertexColors = false, side = THREE.FrontSide, rim = 1, brush = 1, scale = 1, soft = false, sway = false, glow = 0 } = {}) {
  U.uBrush.value ??= brushTexture();
  const m = new THREE.MeshLambertMaterial({ color, map, vertexColors, side });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uRimK: { value: rim }, uBrushK: { value: brush }, uBrushS: { value: scale }, uGlow: { value: glow } });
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
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vPw; varying vec3 vPo; varying vec3 vNo;
        uniform sampler2D uBrush; uniform vec3 uSunC, uShadeC, uRimC, uBounceC, uMistC, uMistSunC, uMistLowC;
        uniform float uRimK, uBrushK, uBrushS, uGlow;`)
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
        float lit = smoothstep(-.035, .035, dot(normal, L) - .08 + b * .55) * smoothstep(.35, .65, sh + b * .5);
        vec3 base = diffuseColor.rgb * (1. + b * .28);
        vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
        float down = clamp(-dot(normal, up) * .5 + .5, 0., 1.);
        vec3 dark = base * uShadeC * 1.02 + base * uBounceC * down * down * .28;
        vec3 paintC = mix(dark, base * uSunC * 1.12, lit);
        float fr = pow(1. - clamp(dot(normal, V), 0., 1.), 2.2);
        float back = smoothstep(-.35, .55, dot(normal, normalize(L + up * .35)));
        float r = smoothstep(.30, .42, fr * back + b * .22) * uRimK;
        paintC = mix(paintC, uRimC * 1.15, clamp(r, 0., 1.) * .92);
        paintC += diffuseColor.rgb * uGlow;
        float dist = length(vViewPosition);
        float f = 1. - exp(-pow(max(dist - 3., 0.) * .042, 1.5));
        f = clamp(f + (1. - smoothstep(0., 2.2, vPw.y)) * smoothstep(8., 26., dist) * .3, 0., .97);
        float toSun = pow(clamp(dot(-V, L), 0., 1.), 5.);
        vec3 mist = mix(mix(uMistLowC, uMistC, smoothstep(-1., 7., vPw.y)), uMistSunC, clamp(toSun * 1.3, 0., 1.));
        outgoingLight = mix(paintC, mist, f);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `paint${soft ? 1 : 0}${sway ? 1 : 0}`;
  return m;
}
