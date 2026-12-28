// The pool that gets built as you scroll. Everything here is modelled in code; no image or model files.
import * as T from './vendor/three.module.min.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t) => (t = clamp(t), t * t * (3 - 2 * t));
const back = (t) => (t = clamp(t), 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2));
const lerp = (a, b, t) => a + (b - a) * t;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// yard (x across, z toward the viewer); pool, tanning ledge and raised spa
const Y = { x0: -10.5, x1: 10.5, z0: -8.2, z1: 6.6, floor: -3.3 };
const LEDGE = { x0: -5, x1: -2.4, z0: -2.5, z1: 2.5, d: .55 };
const DEEP = { x0: -2.4, x1: 5, z0: -2.5, z1: 2.5, d: 2.3 };
const SPA = { x0: 5, x1: 7.6, z0: -2.5, z1: .1, d: 1.1 };
const WALL = { x0: -2, x1: 4.2, z0: -3.35, z1: -2.85, h: 1.15 };

// Brandon's animated yard (tools/yard_film.py) takes over once the 3D one is finished. These are the camera and picture centre that
// put the 3D pool, spa, wall and house on top of the ones in its 1280 x 720 frame, to within about 5 px.
const FILM = { a: .3766, el: .4317, r: 35.45, at: [2.861, .2387, -1.3629], f: 1346.8, cx: 947.36, cy: 324.2 };

export function build(canvas, film) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 200);
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, par = S) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; par.add(e); return e; };
  const box = (x0, x1, y0, y1, z0, z1, m, par) => add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, par);

  const hemi = new T.HemisphereLight('#dcefff', '#5b5240', 1.1); S.add(hemi);
  const sun = new T.DirectionalLight('#fff1d8', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; S.add(sun);

  // ---- ground: four strata with the pool cut out of them
  const hole = () => { const h = new T.Path(); [[-5, 2.5], [-5, -2.5], [7.6, -2.5], [7.6, .1], [5, .1], [5, 2.5]].forEach(([x, z], i) => h[i ? 'lineTo' : 'moveTo'](x, -z)); h.closePath(); return h; };
  const slab = (y0, y1, c, inset = 0) => {
    const s = new T.Shape([[Y.x0 + inset, -Y.z1 + inset], [Y.x1 - inset, -Y.z1 + inset], [Y.x1 - inset, -Y.z0 - inset], [Y.x0 + inset, -Y.z0 - inset]].map((p) => new T.Vector2(...p)));
    s.holes.push(hole()); const g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
    g.rotateX(-Math.PI / 2); const m = add(g, mat(c), 0, y0, 0); return m;
  };
  slab(-.14, 0, '#587a3f'); slab(-.8, -.14, '#5c4634'); slab(-1.9, -.8, '#8a6a4c'); slab(Y.floor, -1.9, '#a98d6b');
  // soil plugs that sink as the hole is dug
  const plugs = [LEDGE, DEEP, SPA].map((r) => {
    const g = new T.BoxGeometry(r.x1 - r.x0, 1, r.z1 - r.z0); g.translate(0, .5, 0);
    const m = add(g, mat('#587a3f'), (r.x0 + r.x1) / 2, Y.floor, (r.z0 + r.z1) / 2); return { m, r };
  });
  const GRASS = new T.Color('#587a3f'), SOIL = new T.Color('#7a5c42');

  // ---- layout: stakes and string
  const plan = new T.Group(); S.add(plan);
  const line = mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .55 });
  const ring = [[-5, 2.5], [-5, -2.5], [7.6, -2.5], [7.6, .1], [5, .1], [5, 2.5], [-5, 2.5]];
  const strings = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [ring[i], ring[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const g = new T.BoxGeometry(L, .05, .09); g.translate(L / 2, 0, 0);
    const e = add(g, line, a[0], .05, a[1], plan); e.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); strings.push(e);
    add(new T.BoxGeometry(.1, .7, .1), mat('#e8743b'), a[0], .3, a[1], plan);
  }

  // ---- excavator and spoil heap
  const dig = new T.Group(); S.add(dig); dig.position.set(-7.4, 0, 1.2);
  const yel = mat('#e9ab2b', { roughness: .55 }), blk = mat('#22262b');
  [-.55, .55].forEach((z) => box(-.95, .95, 0, .42, z - .2, z + .2, blk, dig));
  const cab = new T.Group(); cab.position.y = .45; dig.add(cab);
  box(-1, .6, 0, .6, -.6, .6, yel, cab); box(-.1, .6, .6, 1.35, -.55, .05, mat('#bcd3da', { roughness: .2 }), cab);
  const boom = new T.Group(); boom.position.set(.5, .5, .3); cab.add(boom); const bg = new T.BoxGeometry(2.6, .24, .22); bg.translate(1.3, 0, 0); add(bg, yel, 0, 0, 0, boom);
  const stick = new T.Group(); stick.position.x = 2.55; boom.add(stick); const sg = new T.BoxGeometry(1.7, .18, .18); sg.translate(.85, 0, 0); add(sg, yel, 0, 0, 0, stick);
  add(new T.CylinderGeometry(.34, .34, .6, 10, 1, false, 0, Math.PI), blk, 1.75, 0, 0, stick).rotation.x = Math.PI / 2;
  const heap = add(new T.ConeGeometry(1.9, 1.5, 9), mat('#7a5c42', { flatShading: true }), -8.3, .7, -3.6);

  // ---- helpers for many small parts that arrive one after another
  const D = new T.Object3D(), C = new T.Color();
  function parts(geo, m, list, move) { // list: {p:[x,y,z], s:[x,y,z], r, o:0..1 order, c}
    const I = new T.InstancedMesh(geo, m, list.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; S.add(I);
    list.forEach((q, i) => q.c && I.setColorAt(i, C.set(q.c))); let was = -1;
    return (t) => {
      t = clamp(t); if (t === was) return; was = t; I.visible = t > 0; if (!t) return;
      list.forEach((q, i) => { const k = clamp((t * 1.35 - q.o) / .35); D.position.set(...q.p); D.rotation.set(0, q.r || 0, 0); D.scale.set(...(q.s || [1, 1, 1])); move(D, k, q); I.setMatrixAt(i, D.matrix.identity() && (D.updateMatrix(), D.matrix)); });
      I.instanceMatrix.needsUpdate = true;
    };
  }
  const unit = new T.BoxGeometry(1, 1, 1);

  // ---- rebar
  const bars = [], TH = .035, step = .42, ox = (x) => clamp((x + 5) / 12.6);
  for (const r of [LEDGE, DEEP, SPA]) {
    const y = -r.d + .12, top = r === SPA ? .4 : -.08, ox0 = r.x0 + .1, ox1 = r.x1 - .1, z0 = r.z0 + .1, z1 = r.z1 - .1;
    for (let x = ox0; x <= ox1 + .01; x += step) {
      bars.push({ p: [x, y, (z0 + z1) / 2], s: [TH, TH, z1 - z0], o: ox(x) * .8 });
      for (const z of [z0, z1]) bars.push({ p: [x, (y + top) / 2, z], s: [TH, top - y, TH], o: ox(x) * .8 + .15 });
    }
    for (let z = z0; z <= z1 + .01; z += step) bars.push({ p: [(ox0 + ox1) / 2, y, z], s: [ox1 - ox0, TH, TH], o: .1 + ox(ox0) * .6 });
    for (let h = y + step; h < top; h += step) for (const z of [z0, z1]) bars.push({ p: [(ox0 + ox1) / 2, h, z], s: [ox1 - ox0, TH, TH], o: .3 + ox(ox0) * .5 });
  }
  for (let z = -2.4; z <= 2.41; z += step) { bars.push({ p: [4.9, -1.1, z], s: [TH, 2, TH], o: .85 }, { p: [-4.9, -.28, z], s: [TH, .4, TH], o: .1 }); }
  const rebar = parts(unit, mat('#b0603a', { roughness: .6, metalness: .3 }), bars, (d, k) => { d.scale.multiplyScalar(1); const e = ease(k); if (d.scale.y > .1) { d.position.y -= d.scale.y * (1 - e) / 2; d.scale.y *= e || .001; } else { d.scale.x *= d.scale.x > .1 ? e || .001 : 1; d.scale.z *= d.scale.z > .1 ? e || .001 : 1; } if (!k) d.scale.set(0, 0, 0); });

  // ---- the shell. One material whose colour sweeps from raw gunite to the pebble finish.
  const wipe = { value: -6 };
  const shellM = mat('#a5a39c', { roughness: .95 });
  shellM.onBeforeCompile = (s) => {
    s.uniforms.uWipe = wipe;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uWipe; float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gr=hs(floor(vW*22.)); diffuseColor.rgb*=.93+.12*gr;
        vec3 peb=mix(vec3(.30,.55,.66),vec3(.62,.80,.84),gr); diffuseColor.rgb=mix(diffuseColor.rgb,peb,smoothstep(.25,-.25,vW.x-uWipe));`);
  };
  const shell = [];
  const wallS = (x0, x1, z0, z1, bot, top, o) => { const g = new T.BoxGeometry(x1 - x0, 1, z1 - z0); g.translate(0, .5, 0); const m = add(g, shellM, (x0 + x1) / 2, bot, (z0 + z1) / 2); shell.push({ m, h: top - bot, o }); };
  const W = .2;
  wallS(-5, -2.4, -2.5, 2.5, -.55, -.36, 0); wallS(-2.4, 5, -2.5, 2.5, -2.3, -2.08, .1); wallS(5, 7.6, -2.5, .1, -1.1, -.92, .2);
  wallS(-2.62, -2.4 + W, -2.5, 2.5, -2.3, -.36, .3);
  for (const z of [-2.5, 2.5 - W]) { wallS(-5, -2.4, z, z + W, -.55, 0, .35); wallS(-2.4, 5, z, z + W, -2.3, 0, .4); }
  wallS(-5, -5 + W, -2.5, 2.5, -.55, 0, .35); wallS(5 - W, 5, -2.5, 2.5, -2.3, 0, .5);
  wallS(-2.4, -1.9, 1.2, 2.3, -2.3, -.85, .55); wallS(-1.9, -1.4, 1.2, 2.3, -2.3, -1.35, .55); // steps
  wallS(5, 7.6, -2.5, -2.5 + W, -1.1, .5, .6); wallS(5, 7.6, .1 - W, .1, -1.1, .5, .6); wallS(7.6 - W, 7.6, -2.5, .1, -1.1, .5, .65); wallS(5, 5 + W, -2.5, .1, -1.1, .42, .65);
  wallS(5.2, 7.4, -2.3, -1.85, -1, -.25, .7); wallS(5.2, 7.4, -.55, -.1, -1, -.25, .7);

  // ---- plumbing, equipment, electrical
  const tubes = (list, m, r) => list.map((pts) => {
    const path = new T.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new T.LineCurve3(new T.Vector3(...pts[i]), new T.Vector3(...pts[i + 1])));
    const e = add(new T.TubeGeometry(path, 90, r, 7), m); e.castShadow = false; return e;
  });
  const grow = (l, t) => l.forEach((e, i) => { const k = ease(clamp(t * 1.4 - i * .12)); e.visible = k > 0; e.geometry.setDrawRange(0, Math.floor(e.geometry.index.count * k / 3) * 3); });
  const pvc = tubes([
    [[5.1, .06, 1.6], [8.6, .06, 1.6], [8.6, .06, -4.6]], [[2.5, .06, 2.7], [2.5, .06, 3.3], [9, .06, 3.3], [9, .06, -4.6]],
    [[-5.1, .06, 1], [-5.7, .06, 1], [-5.7, .06, -4], [8.3, .06, -4], [8.3, .06, -4.6]], [[7.7, .06, -1.2], [9.3, .06, -1.2], [9.3, .06, -4.6]]], mat('#f4f4ef', { roughness: .4 }), .075);
  const wire = tubes([
    [[-1, .05, 2.7], [-1, .05, 3.8], [9.7, .05, 3.8], [9.7, .05, -5.4]], [[3.4, .05, 2.7], [3.4, .05, 4.05], [9.9, .05, 4.05], [9.9, .05, -5.4]],
    [[-3.8, .05, -2.7], [-3.8, .05, -4.4], [8, .05, -4.4], [8, .05, -5.4]]], mat('#f0812b', { roughness: .5, emissive: '#c04a00', emissiveIntensity: .35 }), .05);
  const eq = new T.Group(); S.add(eq); eq.position.set(8.9, 0, -5.4);
  box(-1.3, 1.3, 0, .12, -.8, .8, mat('#c3c2bd'), eq);
  const dark = mat('#2f3a44', { roughness: .45 });
  const gear = [];
  const G = (x, z) => { const g = new T.Group(); g.position.set(x, .12, z); eq.add(g); gear.push(g); return g; };
  let g = G(-.8, .3); add(new T.CylinderGeometry(.2, .2, .7, 16), dark, 0, .26, 0, g).rotation.z = Math.PI / 2; box(-.45, -.1, 0, .5, -.18, .18, blk, g);
  g = G(.05, -.1); add(new T.CylinderGeometry(.34, .34, .95, 20), mat('#d8d3c4', { roughness: .5 }), 0, .48, 0, g); add(new T.SphereGeometry(.34, 20, 10, 0, 7, 0, 1.57), dark, 0, .95, 0, g);
  g = G(.85, -.1); box(-.36, .36, 0, .8, -.34, .34, dark, g); box(-.3, .3, .8, .86, -.28, .28, mat('#85909a', { metalness: .5 }), g);
  g = G(.1, .62); box(-.04, .04, 0, .9, -.04, .04, dark, g); box(-.24, .24, .7, 1.25, -.06, .06, mat('#e6e8e8'), g); const led = box(-.14, .14, .95, 1.12, .06, .08, mat('#0c2233', { emissive: '#49d7ff', emissiveIntensity: 0 }), g); led.castShadow = false;

  // ---- tile, coping, stone
  const tiles = [], blues = ['#1c4f86', '#2a69a6', '#17406f', '#3d86bd', '#235a93'];
  const band = (ax, fixed, from, to, sgn, y0 = -.31, rows = 2) => { for (let a = from + .07; a < to; a += .145) for (let j = 0; j < rows; j++) { const p = ax === 'x' ? [a, y0 + j * .145, fixed + sgn * .012] : [fixed + sgn * .012, y0 + j * .145, a]; tiles.push({ p, s: ax === 'x' ? [.13, .13, .03] : [.03, .13, .13], o: ox(p[0]) * .8 + rnd() * .15, c: blues[Math.floor(rnd() * 5)] }); } };
  band('x', -2.3, -4.8, 4.8, 1); band('x', 2.3, -4.8, 4.8, -1); band('z', -4.8, -2.3, 2.3, 1); band('z', 4.8, -2.3, 2.3, -1);
  band('x', .1, 5, 7.6, 1, .1, 3); band('z', 7.6, -2.5, .1, 1, .1, 3); band('z', 5, -2.5, .1, -1, .1, 3);
  const tile = parts(unit, mat('#ffffff', { roughness: .22 }), tiles, (d, k) => { d.scale.multiplyScalar(back(k) || .001); if (!k) d.scale.set(0, 0, 0); });
  const stones = [], lime = ['#d9cfbb', '#cfc3ab', '#e2dac8', '#c8bba2'];
  const cope = (ax, f, a0, a1, y = .06) => { const n = Math.round((a1 - a0) / .62), l = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + l * (i + .5); stones.push({ p: ax === 'x' ? [a, y, f] : [f, y, a], s: ax === 'x' ? [l - .025, .12, .46] : [.46, .12, l - .025], o: ox(ax === 'x' ? a : f) * .75 + rnd() * .1, c: lime[Math.floor(rnd() * 4)] }); } };
  cope('x', 2.63, -5.36, 5.36); cope('x', -2.63, -5.36, 5); cope('z', -5.13, -2.4, 2.4); cope('z', 5.13, .35, 2.4);
  cope('x', -2.4, 5, 7.75, .55); cope('x', 0, 5.2, 7.75, .55); cope('z', 7.5, -2.17, -.23, .55);
  for (let r = 0; r < 8; r++) { let x = WALL.x0; while (x < WALL.x1 - .05) { const l = Math.min(.28 + rnd() * .5, WALL.x1 - x); stones.push({ p: [x + l / 2, .12 + r * .135 + .065, -3.1 + rnd() * .03], s: [l - .02, .125, .5], o: .25 + r * .07 + rnd() * .05, c: ['#c9b89a', '#a8937a', '#d8cbb3', '#8f7d69', '#bda98b'][Math.floor(rnd() * 5)] }); x += l; } }
  for (let x = WALL.x0 + .3; x < WALL.x1; x += .62) stones.push({ p: [x + .01, 1.27, -3.1], s: [.6, .1, .62], o: .85, c: '#e2dac8' });
  const stone = parts(unit, mat('#ffffff', { roughness: .85 }), stones, (d, k) => { d.position.y += (1 - ease(k)) * 1.6; if (!k) d.scale.set(0, 0, 0); });

  // ---- deck
  const pav = []; const hit = (x, z, r, m) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
  for (let x = -7.9; x < 9.2; x += .86) for (let z = -5.55; z < 4.9; z += .86) {
    if ([LEDGE, DEEP].some((r) => hit(x, z, r, .7)) || hit(x, z, SPA, .3) || hit(x, z, WALL, .35) || (x > 7.4 && z < -4.2)) continue;
    pav.push({ p: [x, .045, z], s: [.83, .09, .83], o: clamp(Math.hypot(x - 1, z) / 11) * .9 + rnd() * .08, c: ['#d6cebf', '#cbc2b1', '#dfd8ca', '#c4baa7'][Math.floor(rnd() * 4)] });
  }
  // a plain bed below the pavers, so the joints read as grout and nothing shows through beside the pool
  const deck = parts(unit, mat('#ffffff', { roughness: .8 }), pav, (d, k) => { const e = ease(k); d.position.y += (1 - e) * 1.1; d.rotation.x = (1 - e) * .5; if (!k) d.scale.set(0, 0, 0); });
  const bed = slab(.005, .03, '#a79d8c', 1.6); bed.castShadow = false;

  // ---- house, trees, furniture
  const stucco = mat('#eef0ee'), roof = mat('#3a4450', { flatShading: true }), glass = mat('#24384a', { roughness: .15, emissive: '#ffbf73', emissiveIntensity: 0 });
  box(-9.6, 5.6, 0, 2.9, -8, -6.2, stucco); box(-9.6, -6.4, 0, 2.9, -6.2, -4.4, stucco);
  const hip = (x0, x1, z0, z1, y, h) => { const o = .3, rz = Math.min((z1 - z0) / 2, (x1 - x0) / 2 - .05) + o, zc = (z0 + z1) / 2; x0 -= o; x1 += o; z0 -= o; z1 += o; const a = [x0, y, z1], b = [x1, y, z1], c = [x1, y, z0], d = [x0, y, z0], e = [x0 + rz, y + h, zc], f = [x1 - rz, y + h, zc]; const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([a, b, f, a, f, e, b, c, f, c, d, e, c, e, f, d, a, e].flat(), 3)); q.computeVertexNormals(); add(q, roof); };
  hip(-9.6, 5.6, -8, -6.2, 2.9, 1.15); hip(-9.6, -6.4, -8, -4.4, 2.88, 1.25);
  for (const [a, b] of [[-5.6, -3.6], [-3, -.2], [.4, 2.2], [3, 4.8]]) { box(a, b, .15, 2.3, -6.2, -6.16, glass).castShadow = false; for (let x = a; x <= b + .01; x += (b - a) / 2) box(x - .035, x + .035, .15, 2.3, -6.18, -6.12, dark); }
  box(-8.8, -7.2, .7, 2.2, -4.4, -4.36, glass);
  const leaf = [mat('#4d6f41', { flatShading: true }), mat('#5e8349', { flatShading: true }), mat('#3f5f3b', { flatShading: true })], trunk = mat('#6a5240');
  const tree = (x, z, s) => { add(new T.CylinderGeometry(.09 * s, .14 * s, 1.8 * s, 7), trunk, x, .9 * s, z); for (let i = 0; i < 6; i++) { const a = add(new T.IcosahedronGeometry((.55 + rnd() * .4) * s, 1), leaf[i % 3], x + (rnd() - .5) * 1.1 * s, (1.9 + rnd() * 1.1) * s, z + (rnd() - .5) * 1.1 * s); a.rotation.set(rnd() * 3, rnd() * 3, 0); } };
  tree(-9.6, 3.9, 1); tree(7.4, -7.2, 1.35); tree(9.7, -7.4, 1.05); tree(-9.5, -2.2, .85); tree(10, 5.6, .85);
  for (let i = 0; i < 22; i++) { const m = add(new T.IcosahedronGeometry(.26 + rnd() * .14, 1), leaf[i % 3], -9.7 + i * .93, .2, 6.15 + rnd() * .15); if (i > 7 && i < 14) m.scale.setScalar(.7); }
  const lounge = new T.Group(); S.add(lounge); const white = mat('#f7f7f4', { roughness: .5 });
  for (const z of [-1.1, .6]) { const a = box(-4.6, -3.5, 0, .1, z, z + .55, white, lounge), b = box(-3.5, -2.8, 0, .1, z, z + .55, white, lounge); a.position.y = -.12; b.position.y = .02; b.rotation.z = .5; }
  for (const x of [-1.6, 3.8]) { const bowl = add(new T.CylinderGeometry(.42, .2, .26, 20), mat('#7a4b33'), x, 1.45, -3.1, lounge); bowl.castShadow = true; }

  // ---- water
  const wu = { t: { value: 0 }, sky: { value: new T.Color('#bfe0ee') }, glow: { value: 0 }, a: { value: 1 } };
  const waterM = (deep) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...wu, deep: { value: new T.Color(deep) } },
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w; uniform float t,glow,a; uniform vec3 sky,deep;
      float h(vec2 p){ return sin(p.x*2.1+t*1.1)*.5+sin(p.y*2.7-t*1.3+p.x)*.4+sin((p.x+p.y)*4.3+t*1.9)*.22+sin((p.x*1.7-p.y)*7.1-t*2.3)*.1; }
      void main(){ vec2 e=vec2(.02,0.); vec2 p=w.xz; vec2 d=vec2(h(p+e)-h(p-e),h(p+e.yx)-h(p-e.yx))/.04;
        vec3 n=normalize(vec3(-d.x*.05,1.,-d.y*.05)), v=normalize(cameraPosition-w);
        float f=.04+.96*pow(1.-max(dot(n,v),0.),4.); vec3 r=reflect(-v,n);
        vec3 c=mix(deep,sky,clamp(f*1.1,0.,.85)); c+=pow(max(dot(r,normalize(vec3(.5,.55,-.6))),0.),160.)*(1.-glow)*1.6;
        float c1=0.; vec2 L[4]; L[0]=vec2(-1.,2.2); L[1]=vec2(3.4,2.2); L[2]=vec2(1.2,-2.2); L[3]=vec2(-3.8,-2.2);
        for(int i=0;i<4;i++){ vec2 q=p+d*.12-L[i]; c1+=exp(-dot(q,q)*.42); }
        c+=glow*(c1*vec3(.25,.95,1.15)+vec3(.0,.10,.18));
        float ca=pow(abs(sin(h(p*1.7)*2.6)),9.); c+=ca*.10*(1.-glow*.4);
        gl_FragColor=vec4(c,mix(.72,.95,f)*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const flat = (x0, x1, z0, z1, m) => { const q = new T.PlaneGeometry(x1 - x0, z1 - z0); q.rotateX(-Math.PI / 2); const e = new T.Mesh(q, m); e.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); S.add(e); return e; };
  const water = flat(-4.8, 4.8, -2.3, 2.3, waterM('#1c7fa6')), spaW = flat(5.2, 7.4, -2.3, -.1, waterM('#2fa3b8'));
  const fallM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: wu, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u; uniform float t,a,glow; void main(){ float s=sin(u.x*60.+sin(u.y*9.+t*7.)*1.4)*.5+.5; float f=fract(u.y*2.+t*1.7); gl_FragColor=vec4(mix(vec3(.75,.9,.96),vec3(.7,1.,1.),glow),(.30+.38*s+.12*f)*a*smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)); }' });
  const falls = [-.9, 1.1, 3.1].map((x) => { const q = new T.PlaneGeometry(.95, 1.02, 1, 8); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = .51 - p.getY(i); p.setZ(i, Math.sqrt(y) * .42); } const e = new T.Mesh(q, fallM); e.position.set(x, .36, -2.8); S.add(e); return e; });
  const spill = new T.Mesh(new T.PlaneGeometry(1.3, .6), fallM); spill.rotation.y = -Math.PI / 2; spill.position.set(4.86, .12, -1.2); S.add(spill);

  // ---- night lights
  const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const glow = (c, x, y, z, s) => { const e = new T.Sprite(new T.SpriteMaterial({ map: spr, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); e.position.set(x, y, z); e.scale.setScalar(s); S.add(e); return e; };
  const lamps = [[-1, 2.24], [3.4, 2.24], [1.2, -2.24], [-3.8, -2.24]].map(([x, z]) => glow('#8ff0ff', x, z > 0 ? -.6 : -.45, z, 1.1));
  const fires = [-1.6, 3.8].map((x) => [glow('#ff8a2b', x, 1.85, -3.1, 1.5), glow('#ffe0a0', x, 1.75, -3.1, .7)]).flat();
  const pl = [new T.PointLight('#54e0ff', 0, 9, 1.6), new T.PointLight('#54e0ff', 0, 9, 1.6), new T.PointLight('#ff9a45', 0, 8, 1.8), new T.PointLight('#ff9a45', 0, 8, 1.8), new T.PointLight('#ffb765', 0, 9, 1.8)];
  pl[0].position.set(-1.2, -.6, 0); pl[1].position.set(3, -.6, 0); pl[2].position.set(-1.6, 2, -2.9); pl[3].position.set(3.8, 2, -2.9); pl[4].position.set(-1.5, 1.6, -5.2); pl.forEach((l) => S.add(l));

  // ---- one number, P (0 to 10), sets the whole scene
  const DAY = new T.Color('#fff1d8'), GOLD = new T.Color('#ffb066'), NIGHT = new T.Color('#5a7fd0'), skyD = new T.Color('#bfe0ee'), skyN = new T.Color('#27406f'), skyG = new T.Color('#e8a878'), hD = new T.Color('#dcefff'), hN = new T.Color('#3a5aa0');
  let P = 0, target = 0, tl = 0, W0 = 0, H0 = 0, live = false, raf = 0, t0 = performance.now();
  function pose(p, time) {
    const s = (i) => clamp(p - i); // progress inside beat i
    strings.forEach((e, i) => { e.scale.x = Math.max(.001, ease(p * 7.5 - i * .9 + .4)); }); plan.visible = p < 1.6;
    const d = ease(s(1) * 1.1); plugs.forEach(({ m, r }) => { m.scale.y = Math.max(.01, -Y.floor - r.d * d - .002); m.material.color.lerpColors(GRASS, SOIL, clamp(d * 8)); });
    const dv = ease(p - .75) * (1 - ease((p - 2) * 3)); dig.visible = dv > .01; dig.scale.setScalar(Math.max(.01, dv)); dig.position.x = -7.4 + Math.min(1, d) * .5;
    cab.rotation.y = -.15 + Math.sin(p * 19) * .32; boom.rotation.z = .55 + Math.sin(p * 27) * .16; stick.rotation.z = -1.75 + Math.cos(p * 27) * .3;
    const hv = ease(s(1)) * (1 - ease(s(5) * 1.4)); heap.visible = hv > .01; heap.scale.setScalar(Math.max(.01, hv)); heap.position.y = .7 * hv;
    rebar(s(2) * 1.05); shell.forEach(({ m, h, o }) => { const k = ease((s(3) * 1.3 - o * .9) / .45); m.visible = k > .002; m.scale.y = Math.max(.001, h * k); });
    grow(pvc, s(4)); gear.forEach((q, i) => { const k = back(clamp((s(i === 3 ? 5 : 4) * 1.5 - .3 - i * .15) / .4)); q.visible = k > .01; q.scale.setScalar(Math.max(.01, k)); }); eq.visible = p > 4.1;
    grow(wire, s(5)); led.material.emissiveIntensity = p > 5.7 ? 1.6 : 0;
    const test = p > 5.6 && p < 6 ? (Math.sin(p * 90) > 0 ? .7 : .15) : p >= 6 && p < 9 ? 0 : 0;
    tile(s(6) * 1.5); stone(s(6) * 1.05); deck(s(7) * 1.05); bed.visible = p > 7.25; bed.position.y = lerp(-.03, .005, ease((p - 7.2) * 3));
    pvc.concat(wire).forEach((e) => { if (p > 7.9) e.visible = false; });
    wipe.value = lerp(-6, 9, ease(s(8)));
    const fill = ease(s(9) * 1.7), dusk = ease((p - 9.2) / .55), gold = ease((p - 8.3) / .9) * (1 - dusk);
    water.visible = fill > .002; water.position.y = lerp(-2.05, -.17, fill); spaW.visible = fill > .3; spaW.position.y = lerp(-.8, .36, clamp((fill - .3) / .7));
    wu.a.value = clamp((fill - .82) / .15); falls.concat(spill).forEach((e) => { e.visible = fill > .82; }); water.material.uniforms.a = { value: 1 }; spaW.material.uniforms.a = water.material.uniforms.a;
    const lv = ease((p - 7.6) * 2); lounge.visible = lv > .01; lounge.scale.setScalar(Math.max(.01, lv));
    wu.t.value = time; wu.glow.value = dusk; wu.sky.value.lerpColors(skyD, skyG, gold).lerp(skyN, dusk);
    sun.color.lerpColors(DAY, GOLD, gold).lerp(NIGHT, dusk); sun.intensity = lerp(lerp(3, 2.7, gold), .75, dusk);
    const az = lerp(-.9, 1.05, p / 10); sun.position.set(Math.sin(az) * 18, lerp(lerp(17, 9, gold), 12, dusk), 11); hemi.color.lerpColors(hD, hN, dusk); hemi.intensity = lerp(1.1, .8, dusk);
    glass.emissiveIntensity = dusk * 1.25; lamps.forEach((e) => { e.material.opacity = Math.max(dusk * .85, test); });
    const fl = .85 + Math.sin(time * 11) * .08 + Math.sin(time * 17.3) * .07; fires.forEach((e, i) => { e.material.opacity = dusk * fl; e.scale.y = e.scale.x * (1 + Math.sin(time * 9 + i) * .12); });
    pl[0].intensity = pl[1].intensity = Math.max(dusk * 16, test * 9); pl[2].intensity = pl[3].intensity = dusk * 13 * fl; pl[4].intensity = dusk * 14;
    // camera
    const q = ease(p / 10), wide = W0 / H0 > 1.05, m = filmOn ? ease((p - 8.8) / .9) : 0, a = lerp(lerp(-.62, .42, q) + Math.sin(time * .15) * .015, FILM.a, m), el = lerp(lerp(.80, .40, ease((p - 5) / 5)), FILM.el, m), r = lerp((wide ? lerp(45, 37, q) : lerp(84, 68, q)) * (wide ? clamp(1.26 * H0 / W0 / (W0 >= 2000 ? .63 : .69), 1, 1.32) : 1), FILM.r, m), [tx, ty, tz] = FILM.at;
    const cx = tx * m, cy = lerp(-.6, ty, m), cz = lerp(-.6, tz, m), o = 1 - m; // the camera turns around a point that slides from the yard's middle to the film's
    cam.position.set(cx + Math.sin(a) * Math.cos(el) * r, cy + .6 * o + Math.sin(el) * r, cz + .6 * o + Math.cos(a) * Math.cos(el) * r); cam.lookAt(cx, cy, cz);
    if (wide) cam.setViewOffset(W0, H0, -W0 * (W0 >= 2000 ? .175 : .16), 0, W0, H0); else cam.setViewOffset(W0, H0, 0, H0 * .10, W0, H0);
    if (m) { const [x, y, s] = rect(), k = 1 / (FILM.f * s), X = x + FILM.cx * s, Yc = y + FILM.cy * s, e = cam.projectionMatrix.elements; lens.makePerspective(-X * k, (W0 - X) * k, Yc * k, -(H0 - Yc) * k, 1, 200); lens.elements.forEach((v, i) => { e[i] = lerp(e[i], v, m); }); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
  }
  // ---- the hand-over to the film: where its frame sits on the screen, and a reveal that spreads out from the pool
  const lens = new T.Matrix4(); let filmOn = false, K = 0, shown = -1;
  function rect() { // left, top, scale of the 1280 x 720 frame
    const wide = W0 / H0 > 1.05, w = wide ? Math.min(W0 * (W0 >= 2000 ? .92 : 1), H0 * 1.9) : W0 * 1.44; return [W0 - w, wide ? (H0 - w * .5625) / 2 + H0 * .02 : H0 * .40 - w * .28, w / 1280];
  }
  function hand(dt) {
    if (!film) return; const want = filmOn ? clamp((P - 9.68) / .32) : 0; K = Math.abs(want - K) < .002 ? want : K + (want - K) * (1 - Math.exp(-dt * 6));
    if (filmOn && P > 9.2) { if (film.paused) film.play().catch(() => {}); } else if (!film.paused && filmOn) film.pause();
    if (K === shown) return; shown = K; film.style.visibility = K ? 'visible' : ''; film.style.setProperty('--k', K.toFixed(4)); canvas.style.opacity = 1 - clamp((K - .5) / .4);
  }
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W0 && h === H0) return; W0 = w; H0 = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 1.5 : 1.75)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (film) { const [x, y, s] = rect(); film.style.cssText += `;left:${x}px;top:${y}px;width:${1280 * s}px;height:${720 * s}px`; } }
  function frame(now) { raf = 0; if (!live) return; size(); const dt = Math.min(.25, (now - tl) / 1000); tl = now; P += (target - P) * (1 - Math.exp(-dt * 8)); if (Math.abs(target - P) < .0005) P = target; hand(dt); if (K < 1) { pose(P, (now - t0) / 1000); R.render(S, cam); } raf = requestAnimationFrame(frame); }
  return {
    set p(v) { target = clamp(v, 0, 10); },
    set film(v) { filmOn = v; }, // true once it really plays; until then, and if it never does, the 3D night scene is the ending
    set live(v) { live = v; if (!v && film && filmOn) film.pause(); if (v && !raf) raf = requestAnimationFrame(frame); },
    still(v) { size(); pose(v, 2); R.render(S, cam); }, // one frame, for tests and reduced motion
  };
}
