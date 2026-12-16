/* =====================================================================
   YES CHEF STERLING! — THE 3D SPACE
   ---------------------------------------------------------------------
   Units are meters. The room runs x = -12 … 12 (west → east) and
   z = -10 … 10 (back → front). The street entrance is at z = +10.

     ┌───────────────┬──────────────────────────────────┐ z=-10
     │ CLASS STUDIO  │          OPEN KITCHEN            │
     │               │  ═══ CHEF'S COUNTER (z≈-4) ═══   │
     ├──door─────────┤                                  │
     │ PANTRY   door │        DINING ROOM    booths     │
     ├───────────────┤ wine                             │
     │  (storage)    │ wall        HOST                 │
     └───────────────┴─────────[ ENTRANCE ]─────────────┘ z=+10
       x=-12        x=-4                                x=12

   To move a table, edit TABLE_LAYOUT below. To change colors, edit
   PALETTE. Every item that opens a panel is registered with
   `interactable(...)` — search for it to add your own.
   ===================================================================== */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';
import { TABLES, CLASSES, MENU } from './content.js';

export const PALETTE = {
  copper: 0xc27a45,
  brass: 0xb8935a,
  blackStone: '#121110',
  leather: 0x3a2116,
  steel: 0x9a9da1,
  blackMetal: 0x151413,
  flame: 0xff7a2e,
  warmLight: 0xffc58f,
  sky: 0x07080c,
};

export const ROOM = { H: 4.2, xMin: -12, xMax: 12, zMin: -10, zMax: 10 };
export const SPAWN = { x: 0, z: 15.3, yaw: 0 };                // outside, facing the doors
export const ENTRANCE_INSIDE = { x: 0, z: 8.2, yaw: 0 };       // "Back to Entrance" target

const TABLE_LAYOUT = {
  T1: { x: 4.4, z: 5.4, r: 0.55, seats: 4 },
  T2: { x: 7.6, z: 5.4, r: 0.55, seats: 4 },
  T3: { x: 4.4, z: 2.2, r: 0.55, seats: 4 },
  T4: { x: 7.6, z: 2.2, r: 0.55, seats: 4 },
  T5: { x: 4.4, z: -1.0, r: 0.55, seats: 4 },
  T6: { x: 7.6, z: -1.0, r: 0.55, seats: 4 },
  T7: { x: -2.5, z: 6.4, r: 0.42, seats: 2 },
};
const BOOTHS = { B1: { z: 5.2 }, B2: { z: 1.3 } };

/* Camera targets for "Walk me to…" */
export const DESTS = {
  host: { x: 0.7, z: 6.4, look: [3.4, 1.2, 8.3] },
  dining: { x: 1.2, z: 3.6, look: [7.6, 0.9, 1.0] },
  counter: { x: 4.6, z: -1.2, look: [4.6, 1.5, -8.5] },
  studio: { x: -6.6, z: -3.5, look: [-8.4, 1.1, -6.5], door: 'studio' },
  pantry: { x: -6.6, z: 2.6, look: [-9.8, 1.2, 0.6], door: 'pantry' },
};

export async function buildWorld(renderer, { onProgress = () => {}, quality = 'high' } = {}) {
  TX.setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());
  const hi = quality === 'high';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.sky);
  scene.fog = new THREE.Fog(PALETTE.sky, 26, 70);

  // Subtle reflections from a generated studio environment.
  // Reflections come from a small, dim "restaurant at night" environment: dark walls
  // with a few warm glowing panels, so stone and copper pick up believable highlights.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(24, 8, 24), new THREE.MeshBasicMaterial({ color: 0x1a120d, side: THREE.BackSide })));
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xc89470 });
  for (const [x, y, z, w, h, ry, rx] of [[0, 3.9, 0, 10, 2, 0, Math.PI / 2], [-6, 2, -11.9, 6, 1.5, 0, 0], [8, 2.5, 11.9, 5, 1.5, Math.PI, 0], [11.9, 2, 0, 4, 1.2, -Math.PI / 2, 0]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glowMat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); envScene.add(m);
  }
  envScene.add(new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2).translate(0, -3.9, 0), new THREE.MeshBasicMaterial({ color: 0x2a1b12 })));
  const envTex = pmrem.fromScene(envScene, 0.02).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1.0;
  pmrem.dispose();

  const colliders = [];       // { cx, cz, hx, hz, rot, active }
  const occluders = [];       // meshes that block labels (walls, doors)
  const pickables = [];       // meshes that can be clicked
  const interactables = [];   // { id, kind, title, sub, anchor, hero, range }
  const doors = [];
  const animated = [];        // fn(dt, t)

  const step = async (p, msg) => { onProgress(p, msg); await new Promise((r) => setTimeout(r, 0)); };

  /* ------------------------------ Materials ------------------------------ */
  await step(0.08, 'Polishing the stone…');
  const tex = {
    marble: TX.marble({ size: 512 }),
    marbleWide: TX.marble({ size: 512, repeat: [2, 1] }),
    floorWood: TX.planks({ dark: '#2a180d', light: '#6a4426', repeat: [4, 4] }),
    kitchenFloor: TX.tiles({ cols: 4, rows: 4, a: '#2a2725', b: '#1a1817', grout: '#0d0c0b', repeat: [6, 6] }),
    studioFloor: TX.surface({ a: '#4a4540', b: '#2e2a27', cells: 3, repeat: [2, 2], speck: 0.02 }),
    plaster: TX.surface({ a: '#2d2621', b: '#1f1a17', cells: 3, repeat: [1, 1] }),
    plasterLight: TX.surface({ a: '#5a5047', b: '#443b34', cells: 3, repeat: [1, 1] }),
    subway: TX.tiles({ cols: 6, rows: 12, a: '#1c1c1d', b: '#111112', grout: '#2a2a2a', groutPx: 3, offsetRows: true, repeat: [4, 1.2], gloss: true }),
    slats: TX.slats({ repeat: [6, 1] }),
    leather: TX.surface({ a: '#6a3b22', b: '#3c1f10', cells: 12, size: 256, repeat: [1, 1] }),
    oak: TX.planks({ dark: '#7a5534', light: '#b58a5c', rows: 6, gap: '#5a3d24', size: 512, repeat: [1, 1] }),
    pavers: TX.tiles({ cols: 4, rows: 4, a: '#2e2c2a', b: '#232120', grout: '#121110', groutPx: 5, repeat: [4, 4] }),
    brick: TX.tiles({ cols: 4, rows: 10, a: '#1e1a18', b: '#141110', grout: '#0a0908', groutPx: 4, offsetRows: true, repeat: [2, 4] }),
    oven: TX.tiles({ cols: 8, rows: 6, a: '#5a2c1c', b: '#3a1a10', grout: '#1a0d08', groutPx: 3, offsetRows: true, repeat: [2, 1] }),
    shadow: TX.blobShadow(),
  };
  await step(0.3, 'Setting the tables…');

  const M = {
    marble: new THREE.MeshStandardMaterial({ map: tex.marble, roughness: 0.32, metalness: 0.05 }),
    counterStone: new THREE.MeshStandardMaterial({ map: tex.marbleWide, roughness: 0.18, metalness: 0.05 }),
    floorWood: new THREE.MeshStandardMaterial({ map: tex.floorWood, roughness: 0.55, bumpMap: tex.floorWood, bumpScale: 0.6 }),
    kitchenFloor: new THREE.MeshStandardMaterial({ map: tex.kitchenFloor, roughness: 0.4 }),
    studioFloor: new THREE.MeshStandardMaterial({ map: tex.studioFloor, roughness: 0.7 }),
    plaster: new THREE.MeshStandardMaterial({ map: tex.plaster, roughness: 0.92 }),
    plasterLight: new THREE.MeshStandardMaterial({ map: tex.plasterLight, roughness: 0.9 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 1 }),
    beam: new THREE.MeshStandardMaterial({ color: 0x1b120c, roughness: 0.8 }),
    subway: new THREE.MeshStandardMaterial({ map: tex.subway, roughness: 0.12, metalness: 0.1 }),
    slats: new THREE.MeshStandardMaterial({ map: tex.slats, roughness: 0.7, bumpMap: tex.slats, bumpScale: 1.5 }),
    walnut: new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.55 }),
    oak: new THREE.MeshStandardMaterial({ map: tex.oak, roughness: 0.6 }),
    leather: new THREE.MeshStandardMaterial({ map: tex.leather, color: 0xb07a5a, roughness: 0.55 }),
    copper: new THREE.MeshStandardMaterial({ color: PALETTE.copper, metalness: 1, roughness: 0.28 }),
    copperDark: new THREE.MeshStandardMaterial({ color: 0x8a4f2a, metalness: 1, roughness: 0.4 }),
    brass: new THREE.MeshStandardMaterial({ color: PALETTE.brass, metalness: 1, roughness: 0.3 }),
    steel: new THREE.MeshStandardMaterial({ color: PALETTE.steel, metalness: 1, roughness: 0.32 }),
    blackMetal: new THREE.MeshStandardMaterial({ color: PALETTE.blackMetal, metalness: 0.7, roughness: 0.45 }),
    cast: new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: 0.6, roughness: 0.6 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf1ece4, roughness: 0.25 }),
    plateBlack: new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.35 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd8e4ea, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, depthWrite: false }),
    windowGlass: new THREE.MeshStandardMaterial({ color: 0x1a2228, transparent: true, opacity: 0.28, roughness: 0.04, metalness: 0.2, depthWrite: false }),
    frosted: new THREE.MeshStandardMaterial({ color: 0x1c130d, emissive: 0xff9a50, emissiveIntensity: 0.07, roughness: 0.5 }),
    linen: new THREE.MeshStandardMaterial({ color: 0x1e1b1a, roughness: 0.95 }),
    brick: new THREE.MeshStandardMaterial({ map: tex.brick, roughness: 0.85 }),
    pavers: new THREE.MeshStandardMaterial({ map: tex.pavers, roughness: 0.75 }),
    ovenBrick: new THREE.MeshStandardMaterial({ map: tex.oven, roughness: 0.85 }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xffd6a0 }),
    bulbHot: new THREE.MeshBasicMaterial({ color: 0xffb066 }),
    candle: new THREE.MeshBasicMaterial({ color: 0xffb35c }),
    ember: new THREE.MeshBasicMaterial({ color: 0xff5a14 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
    flameCore: new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
    blueFlame: new THREE.MeshBasicMaterial({ color: 0x3f7bff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
    shadow: new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false, opacity: 0.9 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x46553a, roughness: 0.85, flatShading: true }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x6f7d5c, roughness: 0.8, flatShading: true }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }),
    planter: new THREE.MeshStandardMaterial({ color: 0x1a1817, roughness: 0.6, metalness: 0.2 }),
    fridgeGlow: new THREE.MeshBasicMaterial({ color: 0xf6efe2 }),
    chalk: new THREE.MeshStandardMaterial({ color: 0x202221, roughness: 0.95 }),
  };

  // Matte surfaces get softer reflections than stone and copper.
  for (const [m, k] of [[M.floorWood, 0.35], [M.kitchenFloor, 0.45], [M.studioFloor, 0.3], [M.plaster, 0.25], [M.plasterLight, 0.25], [M.pavers, 0.3], [M.slats, 0.35], [M.leather, 0.5]]) {
    m.envMap = envTex; m.envMapIntensity = k;
  }

  /* ------------------------------ Helpers ------------------------------ */
  const geoCache = new Map();
  const boxGeo = (w, h, d) => { const k = `${w}|${h}|${d}`; if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(w, h, d)); return geoCache.get(k); };

  function addCollider(cx, cz, hx, hz, rot = 0) { const c = { cx, cz, hx, hz, rot, active: true }; colliders.push(c); return c; }

  /** Box sitting on y (bottom), centered at x,z. */
  function box(w, h, d, mat, x, y, z, o = {}) {
    const m = new THREE.Mesh(boxGeo(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    if (o.ry) m.rotation.y = o.ry;
    m.castShadow = o.cast ?? (hi && h > 0.3);
    m.receiveShadow = o.receive ?? true;
    (o.parent || scene).add(m);
    if (o.collide) addCollider(x, z, w / 2 + (o.pad || 0), d / 2 + (o.pad || 0), o.ry || 0);
    if (o.occlude) occluders.push(m);
    return m;
  }

  function cyl(rt, rb, h, mat, x, y, z, seg = 24, o = {}) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open), mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = o.cast ?? false; m.receiveShadow = true;
    (o.parent || scene).add(m);
    return m;
  }

  /** Wall from (x1,z1) to (x2,z2), axis-aligned. Planar UVs scaled so textures stay in proportion. */
  function wall(x1, z1, x2, z2, mat, { h = ROOM.H, y = 0, t = 0.2, collide = true } = {}) {
    const alongX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
    const len = alongX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const w = alongX ? len : t, d = alongX ? t : len;
    const g = new THREE.BoxGeometry(w, h, d);
    // scale UVs so a texture repeat of (1,1) ≈ 4m x 4m
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len / 4), uv.getY(i) * (h / 4));
    const m = new THREE.Mesh(g, mat);
    m.position.set((x1 + x2) / 2, y + h / 2, (z1 + z2) / 2);
    m.receiveShadow = true; m.castShadow = false;
    scene.add(m); occluders.push(m);
    if (collide) addCollider(m.position.x, m.position.z, w / 2, d / 2);
    return m;
  }

  function floor(x1, z1, x2, z2, mat, y = 0, uvScale = 1) {
    const w = x2 - x1, d = z2 - z1;
    const g = new THREE.PlaneGeometry(w, d);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 8) * uvScale, uv.getY(i) * (d / 8) * uvScale);
    const m = new THREE.Mesh(g, mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x1 + w / 2, y, z1 + d / 2); m.receiveShadow = true;
    scene.add(m); return m;
  }

  function contactShadow(x, z, sx, sz, opacity = 0.9) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), M.shadow);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.renderOrder = 1;
    if (opacity !== 0.9) { m.material = M.shadow.clone(); m.material.opacity = opacity; }
    scene.add(m);
  }

  /** Register something that opens a content panel when selected. */
  function interactable(id, { kind, title, sub, anchor, meshes = [], hero = false, range = 9 }) {
    const it = { id, kind, title, sub, anchor: new THREE.Vector3(...anchor), hero, range };
    interactables.push(it);
    meshes.forEach((m) => m.traverse((o) => { if (o.isMesh) { o.userData.iid = id; pickables.push(o); } }));
    return it;
  }

  /* Instancing for repeated small objects (chairs, plates, glasses, jars, bottles) */
  const instGroups = new Map();
  function inst(key, geo, mat, { cast = false } = {}) {
    if (!instGroups.has(key)) instGroups.set(key, { geo, mat, cast, items: [] });
    return instGroups.get(key);
  }
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
  function place(group, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, color = null, iid = null) {
    _q.setFromEuler(_e.set(0, ry, 0)); _p.set(x, y, z); _s.set(sx, sy, sz);
    group.items.push({ m: _m4.clone().compose(_p, _q, _s), color, iid });
  }

  /* --------------------------- Shared geometries --------------------------- */
  const chairUph = mergeGeometries([
    new THREE.BoxGeometry(0.46, 0.08, 0.46).translate(0, 0.47, 0),
    new THREE.BoxGeometry(0.46, 0.5, 0.06).translate(0, 0.76, -0.21),
  ]);
  const chairLegs = mergeGeometries([
    [-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19],
  ].map(([x, z]) => new THREE.CylinderGeometry(0.016, 0.016, 0.46, 6).translate(x, 0.23, z)));
  const stoolTop = new THREE.CylinderGeometry(0.2, 0.19, 0.07, 20).translate(0, 0.76, 0);
  const stoolBase = mergeGeometries([
    new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8).translate(0, 0.37, 0),
    new THREE.TorusGeometry(0.17, 0.012, 6, 20).rotateX(Math.PI / 2).translate(0, 0.3, 0),
    new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20).translate(0, 0.01, 0),
  ]);
  const plateGeo = new THREE.CylinderGeometry(0.13, 0.11, 0.018, 24);
  const glassGeo = new THREE.CylinderGeometry(0.035, 0.028, 0.16, 12, 1, true);
  const candleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10);
  const candleHolder = new THREE.CylinderGeometry(0.045, 0.05, 0.07, 14, 1, true);

  const G = {
    chairUph: inst('chairUph', chairUph, M.leather, { cast: hi }),
    chairLegs: inst('chairLegs', chairLegs, M.blackMetal),
    stoolTop: inst('stoolTop', stoolTop, M.leather, { cast: hi }),
    stoolBase: inst('stoolBase', stoolBase, M.brass),
    plate: inst('plate', plateGeo, M.plateBlack),
    glass: inst('glass', glassGeo, M.glass),
    candle: inst('candle', candleGeo, M.candle),
    candleHolder: inst('candleHolder', candleHolder, M.glass),
  };

  /* ============================== STRUCTURE ============================== */
  await step(0.45, 'Raising the walls…');
  const H = ROOM.H;

  // Floors
  floor(-4, -4.4, 12, 10, M.floorWood);               // dining
  floor(-4, -10, 12, -4.4, M.kitchenFloor);           // kitchen
  floor(-12, -10, -4, -1, M.studioFloor);             // studio
  floor(-12, -1, -4, 10, M.kitchenFloor);             // pantry + storage
  floor(-16, 10, 16, 20, M.pavers);                   // sidewalk

  // Ceiling + beams
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), M.ceiling);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, 0); scene.add(ceil);
  for (let x = -3; x <= 11; x += 2.2) box(0.22, 0.32, 20, M.beam, x, H - 0.32, 0, { cast: false });

  // Outer walls
  wall(-12, -10, 12, -10, M.plaster);                 // back (north)
  wall(-12, -10, -12, 10, M.plaster);                 // west
  wall(12, -10, 12, 10, M.plaster);                   // east (slats added below)
  // Front facade (z = 10): door opening x ∈ [-1.3, 1.3] (h 3.2) and a window x ∈ [3.2, 7.8], y ∈ [0.7, 3.1]
  wall(-12, 10, -1.3, 10, M.plaster, { t: 0.3 });
  wall(1.3, 10, 3.2, 10, M.plaster, { t: 0.3 });
  wall(7.8, 10, 12, 10, M.plaster, { t: 0.3 });
  wall(3.2, 10, 7.8, 10, M.plaster, { h: 0.7, t: 0.3 });
  wall(3.2, 10, 7.8, 10, M.plaster, { y: 3.1, h: H - 3.1, t: 0.3, collide: false });
  wall(-1.3, 10, 1.3, 10, M.plaster, { y: 3.2, h: H - 3.2, t: 0.3, collide: false });

  // East feature wall: dark wood slats
  const slatPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, H), M.slats);
  slatPanel.rotation.y = -Math.PI / 2; slatPanel.position.set(11.89, H / 2, 3); scene.add(slatPanel);

  // West rooms divider (x = -4) with doors at z∈[-3.05,-1.95] (studio) and z∈[0.95,2.05] (pantry)
  wall(-4, -10, -4, -3.05, M.plaster);
  wall(-4, -1.95, -4, 0.95, M.plaster);
  wall(-4, 2.05, -4, 10, M.plaster);
  wall(-4, -3.05, -4, -1.95, M.plaster, { y: 2.4, h: H - 2.4, collide: false });
  wall(-4, 0.95, -4, 2.05, M.plaster, { y: 2.4, h: H - 2.4, collide: false });
  wall(-12, -1, -4, -1, M.plasterLight);              // studio | pantry
  wall(-12, 4, -4, 4, M.plaster);                     // pantry | storage

  // Kitchen side partitions beside the counter
  wall(-4, -4.4, -1.2, -4.4, M.slats, { t: 0.25 });
  wall(10.2, -4.4, 12, -4.4, M.slats, { t: 0.25 });

  // Door trims (brass) for the two inner doors
  for (const zc of [-2.5, 1.5]) {
    box(0.26, 0.06, 1.22, M.brass, -4, 2.4, zc, { cast: false });
    box(0.26, 2.4, 0.05, M.brass, -4, 0, zc - 0.585, { cast: false });
    box(0.26, 2.4, 0.05, M.brass, -4, 0, zc + 0.585, { cast: false });
  }
  // Room signs over the inner doors
  const smallSign = (text) => TX.signTexture(512, 128, (g, w, h) => {
    g.fillStyle = '#120f0d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e6a46e'; g.font = '600 64px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
  });
  for (const [zc, text] of [[-2.5, 'Class Studio'], [1.5, 'The Pantry']]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshStandardMaterial({ map: smallSign(text), emissive: 0xffffff, emissiveMap: smallSign(text), emissiveIntensity: 0.55 }));
    s.rotation.y = Math.PI / 2; s.position.set(-3.88, 2.85, zc); scene.add(s);
  }

  /* ============================== DOORS ============================== */
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x151413, metalness: 0.85, roughness: 0.38 });
  const doorWood = new THREE.MeshStandardMaterial({ color: 0x24160d, roughness: 0.6 });
  function makeDoor(id, { hx, hz, width, height, baseYaw, openDelta, mat, label, handleSide = 1, glass = false }) {
    const pivot = new THREE.Group(); pivot.position.set(hx, 0, hz); pivot.rotation.y = baseYaw; scene.add(pivot);
    if (glass) {
      // steel frame around a tall glass panel, so you can see inside
      const parts = [
        [width, height * 0.22, width / 2, 0], [width, height * 0.18, width / 2, height * 0.82],
        [width * 0.2, height * 0.6, width * 0.1, height * 0.22], [width * 0.2, height * 0.6, width * 0.9, height * 0.22],
      ];
      for (const [w, h, x, y] of parts) occluders.push(box(w, h, 0.07, mat, x, y, 0, { parent: pivot, cast: hi }));
      const pane = box(width * 0.6, height * 0.6, 0.02, M.windowGlass, width / 2, height * 0.22, 0, { parent: pivot, cast: false });
      pane.renderOrder = 2;
    } else {
      occluders.push(box(width, height, 0.07, mat, width / 2, 0, 0, { parent: pivot, cast: hi }));
    }
    // vertical pull handles on both faces
    for (const s of [-1, 1]) box(0.03, 0.9, 0.03, M.brass, width - 0.12, 0.75, s * 0.07, { parent: pivot, cast: false });
    const d = {
      id, pivot, width, baseYaw, openDelta, angle: 0, target: 0, label,
      hinge: new THREE.Vector2(hx, hz),
      collider: addCollider(0, 0, width / 2, 0.06, 0),
      center: new THREE.Vector3(),
      blocked: false,
    };
    syncDoor(d); doors.push(d);
    return d;
  }
  function syncDoor(d) {
    const r = d.baseYaw + d.angle;
    d.pivot.rotation.y = r;
    const ux = Math.cos(r), uz = -Math.sin(r);
    d.collider.cx = d.hinge.x + ux * d.width / 2;
    d.collider.cz = d.hinge.y + uz * d.width / 2;
    d.collider.rot = r;
    const cr = d.baseYaw;
    d.center.set(d.hinge.x + Math.cos(cr) * d.width / 2, 1.2, d.hinge.y - Math.sin(cr) * d.width / 2);
  }
  // Entrance double doors (blackened steel, swing inward)
  const entL = makeDoor('entranceL', { hx: -1.3, hz: 10.0, width: 1.3, height: 3.2, baseYaw: 0, openDelta: Math.PI * 0.48, mat: doorMat, label: 'front doors', glass: true });
  const entR = makeDoor('entranceR', { hx: 1.3, hz: 10.0, width: 1.3, height: 3.2, baseYaw: Math.PI, openDelta: -Math.PI * 0.48, mat: doorMat, label: 'front doors', glass: true });
  entL.pair = entR; entR.pair = entL;
  makeDoor('studio', { hx: -4, hz: -1.95, width: 1.1, height: 2.4, baseYaw: Math.PI / 2, openDelta: Math.PI / 2 * 0.95, mat: doorWood, label: 'Class Studio door' });
  makeDoor('pantry', { hx: -4, hz: 0.95, width: 1.1, height: 2.4, baseYaw: -Math.PI / 2, openDelta: -Math.PI / 2 * 0.95, mat: doorWood, label: 'Pantry door' });

  /* ============================== EXTERIOR ============================== */
  await step(0.55, 'Lighting the sign out front…');
  // facade cladding (outside face) with holes for the door and the window
  {
    const shape = new THREE.Shape(); shape.moveTo(-14, 0); shape.lineTo(14, 0); shape.lineTo(14, 6.5); shape.lineTo(-14, 6.5); shape.lineTo(-14, 0);
    const holeW = new THREE.Path(); holeW.moveTo(3.2, 0.7); holeW.lineTo(3.2, 3.1); holeW.lineTo(7.8, 3.1); holeW.lineTo(7.8, 0.7); holeW.lineTo(3.2, 0.7);
    const holeD = new THREE.Path(); holeD.moveTo(-1.3, 0); holeD.lineTo(-1.3, 3.2); holeD.lineTo(1.3, 3.2); holeD.lineTo(1.3, 0); holeD.lineTo(-1.3, 0);
    shape.holes.push(holeW, holeD);
    const fg = new THREE.ShapeGeometry(shape);
    const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4);
    const f = new THREE.Mesh(fg, M.brick); f.position.set(0, 0, 10.16); f.receiveShadow = true; scene.add(f);
  }
  // parapet above roof line
  box(28, 0.4, 0.5, M.blackMetal, 0, 6.3, 10.2, { cast: false });
  // door surround
  box(3.1, 0.18, 0.4, M.blackMetal, 0, 3.2, 10.25, { cast: false });
  box(0.18, 3.2, 0.4, M.blackMetal, -1.45, 0, 10.25, { cast: false });
  box(0.18, 3.2, 0.4, M.blackMetal, 1.45, 0, 10.25, { cast: false });
  // canopy
  box(5, 0.12, 1.8, M.blackMetal, 0, 3.75, 11.1, { cast: false });
  for (const bx of [-2.3, 2.3]) box(0.04, 0.04, 1.8, M.copper, bx, 3.73, 11.1, { cast: false });
  // Sign
  const signTex = TX.signTexture(2048, 380, (g, w, h) => {
    g.fillStyle = '#0c0a09'; g.fillRect(0, 0, w, h);
    TX.drawMark(g, 70, 40, 300, '#e6a46e');
    g.fillStyle = '#f0c49a'; g.font = '600 200px "Cormorant Garamond", Georgia, serif'; g.textBaseline = 'middle';
    g.fillText('Yes Chef', 420, h / 2 + 10);
    g.font = 'italic 600 200px "Cormorant Garamond", Georgia, serif'; g.fillStyle = '#e6a46e';
    g.fillText('Sterling!', 420 + g.measureText('Yes Chef ').width * 1.02, h / 2 + 10);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.19), new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.9, roughness: 0.5 }));
  sign.position.set(0, 4.75, 10.18); scene.add(sign);
  // Windows (right: clear into the dining room; left: frosted)
  box(4.6, 2.4, 0.06, M.windowGlass, 5.5, 0.7, 10.0, { cast: false, receive: false }).renderOrder = 2;
  box(4.6, 2.4, 0.06, M.frosted, -6.8, 0.7, 10.18, { cast: false });
  for (const mx of [-8.3, -6.8, -5.3]) box(0.06, 2.4, 0.1, M.blackMetal, mx, 0.7, 10.22, { cast: false });
  for (const wx of [5.5, -6.8]) {
    box(4.8, 0.1, 0.35, M.blackMetal, wx, 0.6, 10.25, { cast: false });
    box(4.8, 0.1, 0.35, M.blackMetal, wx, 3.1, 10.25, { cast: false });
  }
  // Planters with olive trees
  function olive(x, z) {
    box(0.9, 0.8, 0.9, M.planter, x, 0, z, { collide: true, pad: 0.05 });
    cyl(0.04, 0.07, 1.5, M.trunk, x, 0.8, z, 8);
    for (const [bx, bz, rot] of [[0.18, 0, 0.5], [-0.15, 0.12, -0.6], [0, -0.17, 0.4]]) {
      const br = cyl(0.015, 0.03, 0.7, M.trunk, x + bx * 0.5, 1.9, z + bz * 0.5, 6); br.rotation.set(bz * 2.5, 0, -bx * 2.5);
    }
    const leaf = new THREE.IcosahedronGeometry(0.2, 1);
    for (let i = 0; i < 26; i++) {
      const a = TX.rand() * Math.PI * 2, r = 0.15 + TX.rand() * 0.5;
      const m = new THREE.Mesh(leaf, i % 3 ? M.foliage : M.foliageLight);
      m.position.set(x + Math.cos(a) * r, 2.15 + TX.rand() * 0.75 - r * 0.3, z + Math.sin(a) * r);
      m.scale.set(0.8 + TX.rand() * 0.6, 0.55 + TX.rand() * 0.35, 0.8 + TX.rand() * 0.6); m.castShadow = hi; scene.add(m);
    }
    contactShadow(x, z, 1.6, 1.6);
  }
  olive(-2.6, 11.2); olive(2.6, 11.2); olive(9.2, 11.0); olive(-9.2, 11.0);
  // wall sconces outside
  for (const sx of [-2.0, 2.0]) {
    box(0.16, 0.5, 0.12, M.blackMetal, sx, 2.3, 10.24, { cast: false });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.bulb); glow.position.set(sx, 2.75, 10.32); scene.add(glow);
  }
  // Outdoor boundary (invisible) so visitors stay near the entrance
  addCollider(0, 16.5, 16, 0.5);
  addCollider(-12.5, 13, 0.5, 4); addCollider(12.5, 13, 0.5, 4);
  // street lamp posts for depth
  for (const lx of [-11, 11]) {
    cyl(0.06, 0.08, 4.6, M.blackMetal, lx, 0, 17.5, 8);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), M.bulb); l.position.set(lx, 4.7, 17.5); scene.add(l);
  }

  /* ============================== HOST STAND ============================== */
  await step(0.62, 'Polishing the host stand…');
  const hostTex = TX.signTexture(512, 512, (g, w, h) => { g.fillStyle = '#1a110b'; g.fillRect(0, 0, w, h); TX.drawEmblem(g, 76, 76, 360, '#d9935c'); });
  const host = new THREE.Group(); host.position.set(3.3, 0, 8.3); host.rotation.y = -0.95; // front faces the aisle and the door scene.add(host);
  box(1.4, 1.08, 0.6, M.walnut, 0, 0, 0, { parent: host });
  box(1.5, 0.05, 0.7, M.counterStone, 0, 1.08, 0, { parent: host });
  box(1.42, 0.04, 0.62, M.brass, 0, 0, 0, { parent: host, cast: false });
  const hostLogo = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshStandardMaterial({ map: hostTex, metalness: 0.3, roughness: 0.4, emissive: 0xffffff, emissiveMap: hostTex, emissiveIntensity: 0.25 }));
  hostLogo.position.set(0, 0.56, 0.305); host.add(hostLogo);
  const lamp = cyl(0.01, 0.01, 0.35, M.brass, 0.5, 1.13, -0.1, 6, { parent: host });
  const lampShade = cyl(0.05, 0.1, 0.12, M.copper, 0.5, 1.46, -0.1, 18, { parent: host, open: true });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M.bulb); lampBulb.position.set(0.5, 1.47, -0.1); host.add(lampBulb);
  addCollider(3.3, 8.3, 0.6, 0.6, host.rotation.y);
  contactShadow(3.3, 8.3, 2, 1.4);
  interactable('host', { kind: 'host', title: 'Host Stand', sub: 'Hours · Contact', anchor: [3.3, 1.75, 8.3], meshes: [host] });

  // Menu easel (left of the door)
  const easel = new THREE.Group(); easel.position.set(-2.0, 0, 8.6); easel.rotation.y = 0.5; scene.add(easel);
  for (const s of [-1, 1]) { const leg = box(0.05, 1.9, 0.05, M.walnut, s * 0.36, 0, 0.12, { parent: easel }); leg.rotation.x = -0.12; }
  const backLeg = box(0.05, 1.8, 0.05, M.walnut, 0, 0, -0.35, { parent: easel }); backLeg.rotation.x = 0.25;
  const menuLines = MENU.dishes.map((d) => [d.name, d.price]);
  const menuTex = TX.chalkboard(768, 1024, 'Tonight', menuLines, { foot: 'SAMPLE MENU' });
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.12, 0.03), [M.walnut, M.walnut, M.walnut, M.walnut, new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: menuTex, emissiveIntensity: 0.12 }), M.walnut]);
  board.position.set(0, 1.25, 0.16); board.rotation.x = -0.12; easel.add(board);
  addCollider(-2.0, 8.6, 0.45, 0.35, 0.5);
  interactable('menu', { kind: 'menu', title: 'Tonight’s Menu', sub: 'Sample dishes & prices', anchor: [-2.0, 2.05, 8.6], meshes: [easel], range: 8 });

  /* ============================== DINING ROOM ============================== */
  await step(0.68, 'Setting the dining room…');
  const tableMeta = Object.fromEntries(TABLES.map((t) => [t.id, t]));
  function roundTable(id, { x, z, r, seats }) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const top = cyl(r, r, 0.05, M.marble, 0, 0.72, 0, 40, { parent: g, cast: hi }); top.castShadow = hi;
    cyl(0.05, 0.05, 0.7, M.blackMetal, 0, 0.02, 0, 10, { parent: g });
    cyl(0.28, 0.3, 0.03, M.blackMetal, 0, 0, 0, 24, { parent: g });
    addCollider(x, z, r * 0.8, r * 0.8);
    contactShadow(x, z, 2.6, 2.6);
    const n = seats, rad = r + 0.36;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 4 * (n === 4 ? 1 : 0) + (n === 2 ? Math.PI / 2 : 0);
      const cx = x + Math.cos(a) * rad, cz = z + Math.sin(a) * rad;
      const ry = Math.atan2(x - cx, z - cz); // chair faces the table
      place(G.chairUph, cx, 0, cz, ry, 1, 1, 1, null, id);
      place(G.chairLegs, cx, 0, cz, ry);
      addCollider(cx, cz, 0.24, 0.24, ry);
      const px = x + Math.cos(a) * r * 0.62, pz = z + Math.sin(a) * r * 0.62;
      place(G.plate, px, 0.775, pz);
      place(G.glass, x + Math.cos(a + 0.45) * r * 0.62, 0.77 + 0.08, z + Math.sin(a + 0.45) * r * 0.62);
    }
    place(G.candleHolder, x, 0.775 + 0.035, z); place(G.candle, x, 0.775 + 0.03, z);
    const meta = tableMeta[id] || { label: id, seats };
    interactable(id, { kind: 'table', title: meta.label, sub: `Seats ${meta.seats} · Reserve`, anchor: [x, 1.45, z], meshes: [g], range: 6.5 });
    return g;
  }
  Object.entries(TABLE_LAYOUT).forEach(([id, t]) => roundTable(id, t));

  // Booths against the east wall
  function boothSet(id, zc) {
    const g = new THREE.Group(); scene.add(g);
    for (const s of [-1, 1]) {
      const bz = zc + s * 0.95;
      box(2.0, 0.46, 0.55, M.leather, 11.0, 0, bz, { parent: g });
      box(2.0, 0.75, 0.16, M.leather, 11.0, 0.46, bz + s * 0.2, { parent: g });
      box(2.0, 0.08, 0.2, M.walnut, 11.0, 1.2, bz + s * 0.22, { parent: g, cast: false });
      addCollider(11.0, bz, 1.0, 0.3);
    }
    box(1.6, 0.05, 0.95, M.marble, 11.1, 0.72, zc, { parent: g });
    box(0.1, 0.72, 0.1, M.blackMetal, 10.6, 0, zc, { parent: g });
    addCollider(11.1, zc, 0.85, 0.5);
    contactShadow(11.0, zc, 2.8, 2.8);
    for (const s of [-1, 1]) { place(G.plate, 10.7, 0.775, zc + s * 0.25); place(G.plate, 11.4, 0.775, zc + s * 0.25); place(G.glass, 10.5, 0.85, zc + s * 0.3); }
    place(G.candleHolder, 11.1, 0.81, zc); place(G.candle, 11.1, 0.805, zc);
    const meta = tableMeta[id];
    interactable(id, { kind: 'table', title: meta.label, sub: `Seats ${meta.seats} · Reserve`, anchor: [10.9, 1.7, zc], meshes: [g], range: 6.5 });
  }
  Object.entries(BOOTHS).forEach(([id, b]) => boothSet(id, b.z));

  // Wine wall on the dining side of x = -4
  {
    box(0.4, 3.4, 5.2, M.walnut, -3.8, 0, 7.1, { cast: false });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), new THREE.MeshBasicMaterial({ color: 0x5a2e14 }));
    glow.rotation.y = Math.PI / 2; glow.position.set(-3.58, 1.75, 7.1); scene.add(glow);
    const bottleGeo = mergeGeometries([new THREE.CylinderGeometry(0.038, 0.038, 0.22, 10).rotateZ(Math.PI / 2), new THREE.CylinderGeometry(0.013, 0.02, 0.1, 8).rotateZ(Math.PI / 2).translate(0.15, 0, 0)]);
    const bottles = inst('bottles', bottleGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.3 }));
    for (let row = 0; row < 14; row++) for (let col = 0; col < 26; col++) {
      if (TX.rand() < 0.1) continue;
      const c = TX.rand() < 0.7 ? 0x1c2a14 : (TX.rand() < 0.5 ? 0x3a0f12 : 0x2b2010);
      place(bottles, -3.5, 0.35 + row * 0.2, 4.75 + col * 0.18, Math.PI, 1, 1, 1, c);
    }
    for (let row = 0; row <= 14; row++) box(0.32, 0.015, 4.9, M.copperDark, -3.52, 0.24 + row * 0.2, 7.1, { cast: false });
    addCollider(-3.7, 7.1, 0.4, 2.6);
  }

  // Pendant lights over tables and booths
  const shadeGeo = new THREE.CylinderGeometry(0.1, 0.24, 0.22, 24, 1, true);
  const cordGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 4);
  const bulbGeo = new THREE.SphereGeometry(0.06, 12, 8);
  const pendants = { shade: inst('shade', shadeGeo, M.copper), cord: inst('cord', cordGeo, M.blackMetal), bulb: inst('bulb', bulbGeo, M.bulb) };
  const pendantSpots = [...Object.values(TABLE_LAYOUT).map((t) => [t.x, t.z]), [11.1, 5.2], [11.1, 1.3]];
  for (const [x, z] of pendantSpots) {
    const y = 2.25;
    place(pendants.cord, x, (y + 0.11 + H) / 2, z, 0, 1, H - y - 0.11, 1);
    place(pendants.shade, x, y, z);
    place(pendants.bulb, x, y - 0.06, z);
  }

  /* ============================== CHEF'S COUNTER ============================== */
  await step(0.74, 'Firing the grill…');
  const counter = new THREE.Group(); scene.add(counter);
  const cx0 = -1.2, cx1 = 10.2, ccx = (cx0 + cx1) / 2, clen = cx1 - cx0;
  box(clen, 1.0, 0.7, M.slats, ccx, 0, -4.4, { parent: counter });           // fluted base
  box(clen + 0.1, 0.06, 1.05, M.counterStone, ccx, 1.0, -4.3, { parent: counter }); // stone top with overhang
  box(clen, 0.03, 0.04, M.brass, ccx, 0.08, -3.99, { parent: counter, cast: false }); // foot rail
  box(clen, 0.35, 0.3, M.counterStone, ccx, 1.06, -4.62, { parent: counter });    // raised pass
  addCollider(ccx, -4.35, clen / 2, 0.55);
  // stools
  for (let i = 0; i < 8; i++) {
    const sx = -0.4 + i * 1.35;
    place(G.stoolTop, sx, 0, -3.35, 0, 1, 1, 1, null, 'counter'); place(G.stoolBase, sx, 0, -3.35);
    addCollider(sx, -3.35, 0.2, 0.2);
    contactShadow(sx, -3.35, 0.8, 0.8, 0.6);
  }
  // plated dishes on the pass
  for (let i = 0; i < 5; i++) { place(G.plate, 0.6 + i * 2.1, 1.43, -4.62); }
  // heat lamps over the pass
  for (let i = 0; i < 5; i++) {
    const lx = 0.6 + i * 2.1;
    place(pendants.cord, lx, (2.0 + H) / 2, -4.62, 0, 1, H - 2.0, 1);
    cyl(0.07, 0.14, 0.18, M.copper, lx, 1.9, -4.62, 18, { open: true });
    const hb = new THREE.Mesh(bulbGeo, M.bulbHot); hb.position.set(lx, 1.9, -4.62); scene.add(hb);
  }
  // Hanging sign over the counter
  const counterSignTex = TX.signTexture(1600, 300, (g, w, h) => {
    g.fillStyle = '#0d0a08'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c27a45'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f0c49a'; g.font = 'italic 600 128px "Cormorant Garamond", Georgia, serif';
    g.fillText('The Chef’s Counter', w / 2, h * 0.42);
    g.fillStyle = '#e6a46e'; g.font = '600 46px Inter, Arial, sans-serif';
    g.fillText('BOOK CHEF STERLING  ·  PRIVATE CHEF  ·  CATERING', w / 2, h * 0.78);
  });
  const csign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.86), new THREE.MeshStandardMaterial({ map: counterSignTex, emissive: 0xffffff, emissiveMap: counterSignTex, emissiveIntensity: 0.85 }));
  csign.position.set(4.5, 3.3, -3.9); scene.add(csign);
  for (const sx of [2.4, 6.6]) place(pendants.cord, sx, 3.75 + 0.225, -3.9, 0, 1, 0.45, 1);
  interactable('counter', { kind: 'counter', title: 'Chef’s Counter', sub: 'Book Chef Sterling', anchor: [4.5, 2.35, -3.9], meshes: [counter, csign], hero: true, range: 14 });

  /* ============================== OPEN KITCHEN ============================== */
  // back wall tiles
  const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.2), M.subway); backsplash.position.set(4, 1.6, -9.89); scene.add(backsplash);
  // range line
  box(6.8, 0.9, 0.9, M.steel, 4, 0, -9.4);
  box(6.8, 0.04, 0.9, M.cast, 4, 0.9, -9.4, { cast: false });
  addCollider(4, -9.4, 3.4, 0.45);
  const burnerGeo = new THREE.TorusGeometry(0.1, 0.012, 6, 24).rotateX(Math.PI / 2);
  const flames = [];
  for (let i = 0; i < 6; i++) {
    const bx = 1.2 + i * 1.12;
    for (const bz of [-9.65, -9.15]) {
      const b = new THREE.Mesh(burnerGeo, M.blueFlame); b.position.set(bx, 0.95, bz); scene.add(b);
    }
  }
  // pans on the range: copper sauté pans + a cast iron
  const panGeo = new THREE.CylinderGeometry(0.17, 0.15, 0.07, 28, 1, true);
  const panBottom = new THREE.CylinderGeometry(0.15, 0.15, 0.01, 28);
  function pan(x, z, mat, handleAngle = 0) {
    const g = new THREE.Group(); g.position.set(x, 0.95, z); g.rotation.y = handleAngle; scene.add(g);
    const p = new THREE.Mesh(panGeo, mat); p.position.y = 0.035; g.add(p);
    const pb = new THREE.Mesh(panBottom, mat); pb.position.y = 0.005; g.add(pb);
    const h = new THREE.Mesh(boxGeo(0.3, 0.02, 0.03), mat); h.position.set(0.3, 0.06, 0); h.rotation.z = 0.15; g.add(h);
    return g;
  }
  pan(1.2, -9.15, M.copper, 0.4); pan(3.44, -9.15, M.cast, -0.3); pan(5.68, -9.15, M.copper, 0.2); pan(6.8, -9.65, M.copper, -0.6);
  // flambé flames rising from two pans
  function flameCluster(x, y, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    const cone = new THREE.ConeGeometry(0.06, 0.4, 10, 1, true);
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Mesh(cone, i % 3 === 0 ? M.flameCore : M.flame);
      f.position.set((TX.rand() - 0.5) * 0.18, 0.18, (TX.rand() - 0.5) * 0.18);
      f.userData.base = 0.7 + TX.rand() * 0.8; f.userData.ph = TX.rand() * 10;
      g.add(f); flames.push(f);
    }
    g.scale.setScalar(scale); return g;
  }
  flameCluster(1.2, 1.0, -9.15, 1.4);
  flameCluster(5.68, 1.0, -9.15, 1.15);
  animated.push((dt, t) => {
    for (const f of flames) {
      const k = f.userData.base * (0.75 + 0.35 * Math.sin(t * 9 + f.userData.ph) + 0.15 * Math.sin(t * 23 + f.userData.ph * 2));
      f.scale.set(1, k, 1); f.position.y = 0.18 * k;
    }
  });
  // copper hood
  const hoodGeo = new THREE.CylinderGeometry(0.5, 1, 1, 4, 1, true).rotateY(Math.PI / 4);
  const hood = new THREE.Mesh(hoodGeo, M.copper); hood.scale.set(5.2, 1.1, 1.3); hood.position.set(4, 2.75, -9.3); scene.add(hood);
  box(3.7, 0.9, 0.9, M.copper, 4, 3.3, -9.55, { cast: false });
  // wood-fired oven (back right)
  {
    const g = new THREE.Group(); g.position.set(9.4, 0, -8.6); scene.add(g);
    box(2.2, 1.0, 1.9, M.ovenBrick, 0, 0, 0, { parent: g });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.ovenBrick);
    dome.scale.set(1.05, 0.95, 0.9); dome.position.y = 1.0; g.add(dome); dome.castShadow = hi;
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24, 0, Math.PI), M.ember); mouth.position.set(0, 1.02, 0.83); g.add(mouth);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 24, Math.PI), M.copperDark); arch.position.set(0, 1.02, 0.84); g.add(arch);
    cyl(0.18, 0.22, 2.3, M.copperDark, 0, 1.9, -0.3, 16, { parent: g });
    const fc = flameCluster(9.4, 1.03, -7.95, 0.9);
    addCollider(9.4, -8.6, 1.15, 1.0);
  }
  // prep island behind the counter
  box(7.4, 0.9, 1.0, M.steel, 4, 0, -6.6);
  box(7.5, 0.06, 1.1, M.oak, 4, 0.9, -6.6);
  addCollider(4, -6.6, 3.75, 0.55);
  // cutting boards, bowls, herbs on the island
  for (let i = 0; i < 4; i++) box(0.5, 0.03, 0.32, M.oak, 1.6 + i * 1.6, 0.96, -6.55, { cast: false });
  const bowlGeo = new THREE.SphereGeometry(0.14, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(bowlGeo, i % 2 ? M.copper : M.porcelain); b.position.set(1.0 + i * 1.5, 1.1, -6.85); scene.add(b); }
  // pot rack with hanging copper pans above the island
  box(6.6, 0.05, 0.05, M.blackMetal, 4, 2.6, -6.6, { cast: false });
  for (let i = 0; i < 9; i++) {
    const px = 1.0 + i * 0.75;
    cyl(0.004, 0.004, 0.3, M.blackMetal, px, 2.3, -6.6, 4);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13 + (i % 3) * 0.03, 0.12 + (i % 3) * 0.03, 0.03, 24), M.copper);
    p.rotation.x = Math.PI / 2; p.position.set(px, 2.12 - (i % 3) * 0.03, -6.6); scene.add(p);
  }
  // kitchen wall shelves
  box(6, 0.04, 0.35, M.walnut, 4, 3.5, -9.75, { cast: false });

  /* ============================== CLASS STUDIO ============================== */
  await step(0.82, 'Prepping the class studio…');
  const studio = new THREE.Group(); scene.add(studio);
  for (const [sx, sz] of [[-9.6, -7.0], [-6.6, -7.0], [-9.6, -4.2], [-6.6, -4.2]]) {
    const st = new THREE.Group(); st.position.set(sx, 0, sz); studio.add(st);
    box(1.9, 0.88, 1.0, M.walnut, 0, 0, 0, { parent: st });
    box(2.0, 0.06, 1.1, M.oak, 0, 0.88, 0, { parent: st });
    box(0.5, 0.01, 0.4, M.cast, -0.55, 0.94, 0, { parent: st, cast: false });
    const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 12), M.oak); rp.rotation.z = Math.PI / 2; rp.position.set(0.3, 0.97, 0.1); st.add(rp);
    const bw = new THREE.Mesh(bowlGeo, M.porcelain); bw.position.set(0.55, 1.08, -0.2); st.add(bw);
    const dough = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 24), new THREE.MeshStandardMaterial({ color: 0xe8cf8a, roughness: 0.9 })); dough.position.set(0.25, 0.945, -0.1); st.add(dough);
    addCollider(sx, sz, 1.0, 0.55);
    contactShadow(sx, sz, 2.6, 1.8);
    // pendant
    place(pendants.cord, sx, (2.51 + H) / 2, sz, 0, 1, H - 2.51, 1);
    place(pendants.shade, sx, 2.4, sz); place(pendants.bulb, sx, 2.34, sz);
  }
  // instructor counter + class board
  box(6, 0.9, 0.8, M.walnut, -8, 0, -9.45); box(6.1, 0.06, 0.9, M.counterStone, -8, 0.9, -9.45);
  addCollider(-8, -9.45, 3.05, 0.45);
  const classLines = CLASSES.list.map((c) => [c.name, c.price.replace(' / person', '').replace(' / couple', '/pair')]);
  const classTex = TX.chalkboard(1280, 720, 'Cooking Classes', classLines, { foot: 'SAMPLE SCHEDULE · TAP TO JOIN A CLASS' });
  const classBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.03), new THREE.MeshStandardMaterial({ map: classTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: classTex, emissiveIntensity: 0.18 }));
  classBoard.position.set(-8, 2.35, -9.88); scene.add(classBoard);
  box(3.75, 2.17, 0.04, M.walnut, -8, 1.265, -9.92, { cast: false });
  // shelves with copper pots on the west wall
  for (let i = 0; i < 3; i++) box(0.35, 0.04, 5, M.walnut, -11.8, 1.3 + i * 0.6, -5.5, { cast: false });
  for (let i = 0; i < 9; i++) cyl(0.12, 0.11, 0.16, M.copper, -11.8, 1.34 + (i % 3) * 0.6, -7.5 + Math.floor(i / 3) * 1.6 + (i % 3) * 0.4, 20);
  interactable('studio', { kind: 'classes', title: 'Class Board', sub: 'Join a cooking class', anchor: [-8, 3.6, -9.7], meshes: [studio, classBoard], range: 11 });

  /* ============================== PANTRY ============================== */
  await step(0.88, 'Stocking the pantry…');
  // shelving on the west wall with jars
  for (let i = 0; i < 4; i++) box(0.45, 0.04, 4.4, M.walnut, -11.75, 0.5 + i * 0.6, 1.5, { cast: false });
  box(0.04, 2.4, 4.4, M.walnut, -11.97, 0.3, 1.5, { cast: false });
  addCollider(-11.75, 1.5, 0.3, 2.2);
  const jarGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.2, 14);
  const lidGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.03, 14);
  const jars = inst('jars', jarGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
  const lids = inst('lids', lidGeo, M.copper);
  const jarColors = [0xd9b26a, 0x8a5a2a, 0xe8d8b0, 0x6a7a3a, 0xa83a22, 0xf0e8d8, 0x3a2a1a, 0xc8a040];
  for (let s = 0; s < 4; s++) for (let k = 0; k < 18; k++) {
    if (TX.rand() < 0.15) continue;
    const jz = -0.5 + k * 0.23, jy = 0.52 + s * 0.6;
    place(jars, -11.72, jy + 0.1, jz, 0, 1, 0.8 + TX.rand() * 0.5, 1, jarColors[Math.floor(TX.rand() * jarColors.length)]);
    place(lids, -11.72, jy + 0.22, jz);
  }
  // Meal-prep fridge on the north wall (glass front, glowing)
  const fridge = new THREE.Group(); fridge.position.set(-8.6, 0, -0.62); scene.add(fridge);
  box(2.6, 2.3, 0.05, M.steel, 0, 0, -0.33, { parent: fridge });            // back
  for (const sx of [-1.275, 1.275]) box(0.05, 2.3, 0.7, M.steel, sx, 0, 0, { parent: fridge });
  box(2.6, 0.15, 0.7, M.steel, 0, 2.15, 0, { parent: fridge });             // top
  box(2.6, 0.3, 0.7, M.steel, 0, 0, 0, { parent: fridge });                 // base
  const fridgeInside = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.85), M.fridgeGlow); fridgeInside.position.set(0, 1.22, -0.3); fridge.add(fridgeInside);
  const boxGeoMP = new THREE.BoxGeometry(0.26, 0.08, 0.18);
  const mealBoxes = inst('mealBoxes', boxGeoMP, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
  const mpColors = [0x1a1a1a, 0x7a9a3a, 0xc86a2a, 0x1a1a1a, 0xe0c070];
  for (let s = 0; s < 4; s++) { box(2.45, 0.02, 0.5, M.glass, 0, 0.4 + s * 0.45, 0, { parent: fridge, cast: false }); for (let k = 0; k < 7; k++) place(mealBoxes, -8.6 - 0.96 + k * 0.32, 0.46 + s * 0.45, -0.62, 0, 1, 1 + (k % 2) * 0.4, 1, mpColors[(k + s) % mpColors.length]); }
  const fridgeDoor = box(2.5, 1.85, 0.03, M.glass, 0, 0.3, 0.34, { parent: fridge, cast: false }); fridgeDoor.renderOrder = 2;
  box(0.03, 1.4, 0.04, M.steel, 0.05, 0.5, 0.39, { parent: fridge, cast: false });
  addCollider(-8.6, -0.62, 1.3, 0.38);
  interactable('mealprep', { kind: 'mealprep', title: 'Meal Prep', sub: 'Weekly plans', anchor: [-8.6, 2.65, -0.5], meshes: [fridge], range: 8 });
  // Catering display table with a grazing board
  const cat = new THREE.Group(); cat.position.set(-8.4, 0, 2.2); scene.add(cat);
  box(2.4, 0.86, 1.1, M.walnut, 0, 0, 0, { parent: cat });
  box(2.5, 0.05, 1.2, M.counterStone, 0, 0.86, 0, { parent: cat });
  box(1.9, 0.03, 0.7, new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.7 }), 0, 0.91, 0, { parent: cat });
  const nibble = new THREE.IcosahedronGeometry(0.04, 0);
  const food = inst('food', nibble, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
  const foodColors = [0x6a1a3a, 0xe8c870, 0xc84a3a, 0x7a9a3a, 0xf0e0c0, 0xa8603a, 0x3a1a2a];
  for (let i = 0; i < 160; i++) place(food, -8.4 + (TX.rand() - 0.5) * 1.7, 0.97, 2.2 + (TX.rand() - 0.5) * 0.6, TX.rand() * 3, 1 + TX.rand(), 0.7 + TX.rand() * 0.6, 1 + TX.rand(), foodColors[i % foodColors.length]);
  for (let i = 0; i < 3; i++) cyl(0.09, 0.07, 0.06, M.copper, -9.2 + i * 0.8, 0.94, 2.62, 18);
  addCollider(-8.4, 2.2, 1.25, 0.6);
  contactShadow(-8.4, 2.2, 3, 1.8);
  interactable('catering', { kind: 'catering', title: 'Catering', sub: 'Packages & quotes', anchor: [-8.4, 1.75, 2.2], meshes: [cat], range: 8 });
  // pantry sign on the south wall
  const pantrySign = TX.signTexture(1024, 256, (g, w, h) => {
    g.fillStyle = '#120f0d'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f0c49a'; g.font = 'italic 600 92px "Cormorant Garamond", Georgia, serif'; g.fillText('Catering & Meal Prep', w / 2, h * 0.42);
    g.fillStyle = '#e6a46e'; g.font = '600 32px Inter, Arial, sans-serif'; g.fillText('FROM OUR KITCHEN TO YOURS', w / 2, h * 0.78);
  });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: pantrySign, emissive: 0xffffff, emissiveMap: pantrySign, emissiveIntensity: 0.6 }));
  ps.rotation.y = Math.PI; ps.position.set(-8, 2.8, 3.88); scene.add(ps);

  /* ============================== LIGHTING ============================== */
  await step(0.93, 'Dimming the lights…');
  scene.add(new THREE.HemisphereLight(0x9a7a60, 0x1a120c, 0.75));
  const lights = [];
  function spot(x, y, z, tx, ty, tz, intensity, color, angle, shadow) {
    const s = new THREE.SpotLight(color, intensity, 0, angle, 0.85, 2);
    s.position.set(x, y, z); s.target.position.set(tx, ty, tz);
    scene.add(s, s.target);
    if (shadow && hi) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02; s.shadow.radius = 4; s.shadow.camera.near = 0.5; s.shadow.camera.far = 14; }
    lights.push(s); return s;
  }
  function point(x, y, z, intensity, color, distance = 0) { const p = new THREE.PointLight(color, intensity, distance, 2); p.position.set(x, y, z); scene.add(p); lights.push(p); return p; }
  spot(6.0, 4.1, 3.6, 6.0, 0, 2.2, 170, 0xffd2a0, 0.78, true);
  spot(4.5, 4.1, -2.9, 4.5, 0.9, -4.6, 150, 0xffc890, 0.62, true);
  const flameLight = point(3.5, 1.5, -8.8, 50, 0xff7a30, 14);
  const ovenLight = point(9.4, 1.1, -7.6, 35, 0xff6020, 10);
  point(4, 3.4, -6.2, 75, 0xffd8b0, 16);
  point(6.2, 3.6, -0.4, 60, 0xffd2a0, 14);
  point(-8, 3.7, -5.6, 140, 0xffd6a8, 7.2); // short range so it stays inside the studio
  point(-8, 3.7, 1.6, 80, 0xffd6a8, 5.8);   // stays inside the pantry
  point(2.2, 3.6, 7.6, 95, 0xffc890, 14);
  point(10.4, 3.2, 3.2, 75, 0xffc08a, 12);
  point(-2.8, 2.3, 7.1, 25, 0xff9a50, 7);
  spot(0, 5.6, 13.2, 0, 1.2, 10.2, 260, 0xffc08a, 0.85, false); // washes the sign and door
  point(0, 3.0, 13.0, 30, 0xffb070, 10);
  for (const sx of [-5.2, 5.2]) spot(sx, 0.3, 11.6, sx, 5.5, 10.2, 120, 0xffb070, 0.55, false); // facade uplights
  animated.push((dt, t) => {
    flameLight.intensity = 50 + Math.sin(t * 11) * 8 + Math.sin(t * 27) * 5;
    ovenLight.intensity = 35 + Math.sin(t * 7 + 1) * 6 + Math.sin(t * 19) * 4;
  });

  /* ============================== FINALIZE INSTANCES ============================== */
  for (const [key, g] of instGroups) {
    if (!g.items.length) continue;
    const im = new THREE.InstancedMesh(g.geo, g.mat, g.items.length);
    g.items.forEach((it, i) => { im.setMatrixAt(i, it.m); if (it.color != null) im.setColorAt(i, new THREE.Color(it.color)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = g.cast; im.receiveShadow = true;
    im.userData.instIids = g.items.map((it) => it.iid);
    if (g.items.some((it) => it.iid)) pickables.push(im);
    im.computeBoundingSphere();
    scene.add(im);
  }

  await step(1, 'Ready.');

  /* ------------------------------ Zones ------------------------------ */
  function zoneAt(x, z) {
    if (z > 10.1) return 'Outside · Front Entrance';
    if (x < -4) return z < -1 ? 'Class Studio' : (z < 4 ? 'The Pantry' : '');
    if (z < -1.8 && x > -1.5) return 'The Chef’s Counter';
    if (z > 6.8 && x < 5) return 'Host Stand';
    return 'Dining Room';
  }

  return {
    scene, colliders, occluders, pickables, interactables, doors, syncDoor, zoneAt,
    update(dt, t) { for (const f of animated) f(dt, t); },
  };
}
