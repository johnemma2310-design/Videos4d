// stick3DD (2026-11-30): colourful suburban town. A street runs along -Z; actors stand on the left pavement near
// (-3, -2) and the camera looks along -Z from +Z, as in the other street sets.
// Layout (x): front lawns + houses on the left (x < -6), pavement -6..-1, asphalt road -1..7, pavement 7..10,
// lawns + houses on the right (x > 12). Rounded trees, classic street lamps, soft hills closing the horizon.
import * as THREE from "three";

export type SuburbParams = {
  seed: number;
  /** fraction of windows lit (night) */
  lit: number;
  /** house wall colours, picked in turn */
  walls: string[];
  roofs: string[];
  grass: string;
  road: string;
  pavement: string;
  hills: string;
  /** how far the street runs (studs) */
  length: number;
};

export const SUBURB_DEFAULTS: SuburbParams = {
  seed: 7, lit: 0.1,
  walls: ["#f1dcb4", "#a9d4ec", "#f6e08a", "#c99a6a", "#f2b8a8", "#cfe6b8", "#e8e2d6"],
  roofs: ["#b0453a", "#3f5a7a", "#7a4a32", "#5a6a42", "#8a3a4a"],
  grass: "#7cbf5a", road: "#4a4c52", pavement: "#c9c4ba", hills: "#7fae6a", length: 160,
};

const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });

const mesh = (scene: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], ry = 0, cast = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.y = ry;
  m.castShadow = cast; m.receiveShadow = true;
  scene.add(m);
  return m;
};

/** a gable roof prism: triangle extruded along the depth */
const gable = (w: number, h: number, d: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};

const WHITE = std("#fbfbf6");
const GLASS_DARK = std("#3a5a7a", { roughness: 0.25, metalness: 0.1 });
const GLASS_LIT = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd890").multiplyScalar(1.6) });

/** a suburban house facing +X (left side of the street) or -X (right side) */
const house = (scene: THREE.Scene, x: number, z: number, face: 1 | -1, wall: string, roof: string, r: () => number, lit: number) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = face === 1 ? Math.PI / 2 : -Math.PI / 2;   // the house's front (+Z local) faces the street
  scene.add(g);
  const W = 8 + r() * 2, D = 7, H = 5 + r() * 1.5, two = r() < 0.45;
  const H2 = two ? H + 3.4 : H;
  const wm = std(wall), rm = std(roof);
  mesh(g, new THREE.BoxGeometry(W, H2, D), wm, [0, H2 / 2, 0]);
  mesh(g, gable(W + 0.9, 2.8, D + 1.0), rm, [0, H2, 0]);   // gable end facing the street, ridge front-to-back
  mesh(g, new THREE.BoxGeometry(0.9, 2.2, 0.9), std("#8a5a4a"), [W * 0.28, H2 + 1.6, -D * 0.15]);   // chimney
  // windows with white frames (front), lit at random at night
  const rows = two ? [2.6, 6.0] : [2.6];
  for (const y of rows) for (const wx of [-W * 0.3, W * 0.3]) {
    if (y === 2.6 && wx > 0 && !two) continue;
    mesh(g, new THREE.BoxGeometry(1.9, 1.7, 0.16), WHITE, [wx, y, D / 2 + 0.04], 0, false);
    mesh(g, new THREE.BoxGeometry(1.5, 1.3, 0.1), r() < lit ? GLASS_LIT : GLASS_DARK, [wx, y, D / 2 + 0.1], 0, false);
    mesh(g, new THREE.BoxGeometry(0.1, 1.3, 0.14), WHITE, [wx, y, D / 2 + 0.13], 0, false);
    mesh(g, new THREE.BoxGeometry(1.5, 0.1, 0.14), WHITE, [wx, y, D / 2 + 0.13], 0, false);
  }
  // door + porch with posts and a small roof
  const dx = two ? 0 : W * 0.22;
  mesh(g, new THREE.BoxGeometry(1.4, 2.6, 0.14), std(["#7a3a2a", "#2a4a6a", "#3a6a4a"][Math.floor(r() * 3)]), [dx, 1.6, D / 2 + 0.06]);
  mesh(g, new THREE.SphereGeometry(0.08, 10, 8), std("#e0c050", { metalness: 0.5, roughness: 0.3 }), [dx + 0.45, 1.6, D / 2 + 0.18], 0, false);
  mesh(g, new THREE.BoxGeometry(3.2, 0.3, 2.2), std("#d8d0c4"), [dx, 0.15, D / 2 + 1.1]);
  for (const px of [-1.4, 1.4]) mesh(g, new THREE.CylinderGeometry(0.12, 0.12, 2.9, 12), WHITE, [dx + px, 1.6, D / 2 + 2.0]);
  mesh(g, new THREE.BoxGeometry(3.6, 0.25, 2.6), rm, [dx, 3.1, D / 2 + 1.2]);
  // little fence along the lawn
  for (let i = 0; i < 7; i++) mesh(g, new THREE.BoxGeometry(0.18, 1.0, 0.18), WHITE, [-W / 2 + i * (W / 6), 0.5, D / 2 + 4.6], 0, false);
  mesh(g, new THREE.BoxGeometry(W, 0.14, 0.12), WHITE, [0, 0.8, D / 2 + 4.6], 0, false);
};

/** rounded stylised tree: cylinder trunk + overlapping round crowns */
const tree = (scene: THREE.Scene, x: number, z: number, r: () => number, s = 1) => {
  mesh(scene, new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 3 * s, 10), std("#7a5232"), [x, 1.5 * s, z]);
  const greens = ["#4f9a3e", "#5fae48", "#3f8a36"];
  for (let i = 0; i < 4; i++) {
    const ox = (r() - 0.5) * 1.6 * s, oz = (r() - 0.5) * 1.6 * s, oy = 3.4 * s + r() * 1.2 * s, rr = (1.1 + r() * 0.6) * s;
    mesh(scene, new THREE.IcosahedronGeometry(rr, 2), std(greens[i % 3]), [x + ox, oy, z + oz]);
  }
};

/** classic street lamp: dark pole, curved arm, glowing lantern */
const lamp = (scene: THREE.Scene, x: number, z: number, side: 1 | -1, lit: boolean) => {
  const iron = std("#2a2c32", { roughness: 0.5, metalness: 0.3 });
  mesh(scene, new THREE.CylinderGeometry(0.12, 0.18, 6.5, 12), iron, [x, 3.25, z]);
  mesh(scene, new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12), iron, [x, 0.15, z]);
  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 16, Math.PI / 2), iron);
  arm.position.set(x + side * 0.6, 6.5, z); arm.rotation.z = side > 0 ? Math.PI / 2 : 0; scene.add(arm);
  const glow = lit ? new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2a0").multiplyScalar(2.2) }) : std("#f6f0d8", { emissive: "#806a30", emissiveIntensity: 0.3 });
  mesh(scene, new THREE.SphereGeometry(0.42, 16, 12), glow, [x + side * 1.2, 6.1, z], 0, false);
  if (lit) { const pl = new THREE.PointLight("#ffd8a0", 6, 14, 1.6); pl.position.set(x + side * 1.2, 5.8, z); scene.add(pl); }
};

export const buildSuburb = (scene: THREE.Scene, p: SuburbParams) => {
  const r = rng(p.seed);
  const L = p.length, zMid = -L / 2 + 20;
  // ground: grass everywhere, then road and pavements on top
  mesh(scene, new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), std(p.grass), [0, 0, zMid], 0, false);
  mesh(scene, new THREE.PlaneGeometry(8, L + 60).rotateX(-Math.PI / 2), std(p.road, { roughness: 0.95 }), [3, 0.02, zMid], 0, false);
  for (const z of Array.from({ length: Math.ceil((L + 60) / 6) }, (_, i) => 30 - i * 6))   // dashed centre line
    mesh(scene, new THREE.PlaneGeometry(0.22, 2.6).rotateX(-Math.PI / 2), std("#f2e6b0"), [3, 0.03, z], 0, false);
  for (const [cx, w] of [[-3.5, 5], [8.5, 3]] as const) {
    mesh(scene, new THREE.BoxGeometry(w, 0.06, L + 60), std(p.pavement), [cx, 0.03, zMid], 0, false);   // fina: los pies quedan en Y=0
    for (let z = 30; z > -L - 30; z -= 2.5)   // paving joints
      mesh(scene, new THREE.BoxGeometry(w, 0.02, 0.06), std("#a8a298"), [cx, 0.065, z], 0, false);
  }
  // houses on both sides, alternating colours
  let k = 0;
  for (let z = 6; z > -L; z -= 15, k++) {
    house(scene, -15, z, 1, p.walls[k % p.walls.length], p.roofs[k % p.roofs.length], r, p.lit);
    house(scene, 21, z - 7, -1, p.walls[(k + 3) % p.walls.length], p.roofs[(k + 2) % p.roofs.length], r, p.lit);
    tree(scene, -8.5, z - 7.5, r, 0.9 + r() * 0.3);
    tree(scene, 13.5, z, r, 0.9 + r() * 0.3);
    if (k % 2 === 0 && z < -10) { lamp(scene, -1.4, z - 3, 1, p.lit > 0.4); lamp(scene, 9.6, z - 10, -1, p.lit > 0.4); }
  }
  // soft hills closing the horizon (back and sides)
  const hm = std(p.hills, { roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const hx = -160 + i * 40 + (r() - 0.5) * 20, hr = 40 + r() * 30;
    mesh(scene, new THREE.SphereGeometry(hr, 24, 12), hm, [hx, -hr * 0.55, -L - 60 - r() * 40], 0, false);
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++)
    mesh(scene, new THREE.SphereGeometry(45, 20, 10), hm, [sx * (110 + r() * 30), -25, 20 - i * 50], 0, false);
};
