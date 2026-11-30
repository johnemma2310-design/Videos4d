// Hair and hats sitting on the head (head: radius 0.6, height 1.2, origin at the chin, face toward +Z).
// stick3DD (2026-11-30): organic shapes instead of boxes — smooth ellipsoids, capsules and tapered curved locks
// (TubeGeometry along a Catmull-Rom curve whose rings shrink toward the tip). Smooth shading everywhere.
import * as THREE from "three";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "bald" | "beanie" | "rainHat"
  | "fringe" | "topHat";

type V3 = [number, number, number];

const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: V3, rot: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};

/** smooth dome covering the top of the head */
const dome = (r: number, h: number, back = 0.5) => {
  const g = new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * back);
  g.scale(1, h / r, 1);
  return g;
};

/** a tapered curved lock: thick at the root, pointed at the tip */
export const lock = (pts: V3[], r0: number, taper = 0.85, seg = 24, radial = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, r0, radial, false);
  const pos = g.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg);
    const k = 1 - taper * Math.pow(i / seg, 1.3);
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
};

const ball = (r = 1) => new THREE.SphereGeometry(r, 24, 14);

export const buildHair = (style: HairStyle, color: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  const shade = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), roughness: 0.65 });
  switch (style) {
    case "sidePart": { // swept cap, lower on one side, with a soft fringe bulge and short sideburns
      add(grp, dome(0.71, 0.62), mat, [0, 0.8, -0.05], [-0.3, 0, -0.14], [1, 1, 1.03]);
      add(grp, ball(0.3), mat, [0.22, 1.0, 0.34], [0, 0, -0.3], [1.25, 0.5, 1]);
      for (const sx of [-1, 1]) add(grp, lock([[sx * 0.6, 0.86, 0.1], [sx * 0.62, 0.66, 0.14], [sx * 0.6, 0.5, 0.16]], 0.07, 0.8), mat, [0, 0, 0]);
      break;
    }
    case "fringe": { // kid: smooth cap + 9 curved locks falling over the forehead
      add(grp, dome(0.69, 0.62), mat, [0, 0.82, -0.03]);
      for (let i = 0; i < 9; i++) {
        const x = -0.48 + i * 0.12, bend = (i - 4) * 0.035;
        add(grp, lock([[x * 0.9, 1.3, 0.18], [x + bend * 0.5, 1.12, 0.56], [x + bend, 0.88, 0.66]], 0.085, 0.9), i % 2 ? shade : mat, [0, 0, 0]);
      }
      for (const sx of [-1, 1]) add(grp, lock([[sx * 0.55, 1.05, 0.2], [sx * 0.66, 0.8, 0.25], [sx * 0.62, 0.58, 0.28]], 0.09, 0.85), mat, [0, 0, 0]);
      break;
    }
    case "bob": { // rounded shoulder-length bob with a curved fringe
      add(grp, dome(0.72, 0.66), mat, [0, 0.82, 0]);
      add(grp, ball(1), mat, [0, 0.55, -0.22], [0, 0, 0], [0.74, 0.62, 0.55]);
      for (const sx of [-1, 1]) add(grp, ball(1), mat, [sx * 0.55, 0.55, 0.05], [0, 0, 0], [0.2, 0.52, 0.5]);
      for (let i = 0; i < 6; i++) add(grp, lock([[-0.4 + i * 0.16, 1.28, 0.25], [-0.42 + i * 0.165, 1.08, 0.58], [-0.44 + i * 0.17, 0.95, 0.64]], 0.1, 0.7), mat, [0, 0, 0]);
      break;
    }
    case "long": { // long hair with a middle parting, flowing down the back, one lock in front of the shoulder
      add(grp, dome(0.72, 0.66), mat, [0, 0.82, 0]);
      add(grp, new THREE.CapsuleGeometry(0.62, 1.1, 10, 24), mat, [0, 0.25, -0.32], [0.12, 0, 0], [1.05, 1, 0.55]);
      for (const sx of [-1, 1]) add(grp, lock([[sx * 0.05, 1.28, 0.45], [sx * 0.45, 1.05, 0.55], [sx * 0.66, 0.55, 0.3], [sx * 0.7, -0.2, 0.25]], 0.17, 0.6), sx > 0 ? mat : shade, [0, 0, 0]);
      break;
    }
    case "ponytail": { // wrapped hair with a middle parting and a curved ponytail behind
      add(grp, dome(0.71, 0.64), mat, [0, 0.82, 0]);
      for (const sx of [-1, 1]) add(grp, lock([[sx * 0.04, 1.3, 0.42], [sx * 0.4, 1.12, 0.5], [sx * 0.62, 0.8, 0.2], [sx * 0.45, 0.72, -0.4]], 0.14, 0.5), mat, [0, 0, 0]);
      add(grp, ball(0.16), shade, [0, 0.95, -0.66]);
      add(grp, lock([[0, 0.95, -0.7], [0, 0.85, -0.98], [0, 0.4, -1.02], [0, -0.1, -0.85]], 0.2, 0.85), mat, [0, 0, 0]);
      break;
    }
    case "tufts": { // short soft tufts
      add(grp, dome(0.68, 0.5), mat, [0, 0.9, 0]);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9, x = Math.cos(a) * 0.34, z = Math.sin(a) * 0.34;
        add(grp, lock([[x, 1.2, z], [x * 1.2, 1.36, z * 1.2], [x * 1.5, 1.42, z * 1.5]], 0.11, 0.9), mat, [0, 0, 0]);
      }
      break;
    }
    case "bun":
      add(grp, dome(0.71, 0.6), mat, [0, 0.84, 0]);
      add(grp, ball(0.28), mat, [0, 1.42, -0.12], [0, 0, 0], [1, 0.9, 1]);
      add(grp, new THREE.TorusGeometry(0.2, 0.05, 10, 24), shade, [0, 1.3, -0.1], [Math.PI / 2, 0, 0]);
      break;
    case "curly":
      add(grp, dome(0.7, 0.58), mat, [0, 0.84, 0]);
      for (let i = 0; i < 14; i++) {
        const a = i * 0.9, h = 0.95 + (i % 3) * 0.14, r = 0.5 - (i % 3) * 0.08;
        add(grp, ball(0.2 + (i % 2) * 0.04), i % 3 ? mat : shade, [Math.cos(a) * r, h, Math.sin(a) * r - 0.04]);
      }
      break;
    case "spikyTop": { // anime-style spikes: curved tapered locks swept back
      add(grp, dome(0.69, 0.52), mat, [0, 0.9, 0]);
      for (let i = 0; i < 9; i++) {
        const x = -0.4 + (i % 5) * 0.2, z = i < 5 ? 0.2 : -0.15;
        add(grp, lock([[x, 1.2, z], [x * 1.1, 1.5, z - 0.12], [x * 1.2, 1.7, z - 0.35]], 0.13, 0.95), i % 2 ? shade : mat, [0, 0, 0]);
      }
      break;
    }
    case "rainHat": // a domed hat with a wide brim, lower at the back
      add(grp, dome(0.7, 0.6), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(1.08, 1.16, 0.09, 40), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "beanie":
      add(grp, dome(0.69, 0.62), mat, [0, 0.78, 0]);
      add(grp, new THREE.TorusGeometry(0.66, 0.1, 12, 40), shade, [0, 0.84, 0], [Math.PI / 2, 0, 0]);
      break;
    case "topHat": { // mayor's top hat: tall soft crown, curved brim, ribbon
      const ribbon = new THREE.MeshStandardMaterial({ color: "#b8202a", roughness: 0.5 });
      add(grp, new THREE.CylinderGeometry(0.55, 0.5, 1.05, 40), mat, [0, 1.62, 0]);
      add(grp, new THREE.CylinderGeometry(0.56, 0.56, 0.08, 40), mat, [0, 2.13, 0]);
      add(grp, new THREE.CylinderGeometry(0.515, 0.505, 0.18, 40), ribbon, [0, 1.2, 0]);
      add(grp, new THREE.CylinderGeometry(0.95, 0.95, 0.06, 48), mat, [0, 1.1, 0]);
      add(grp, new THREE.TorusGeometry(0.93, 0.06, 12, 48), mat, [0, 1.14, 0], [Math.PI / 2, 0, 0]);   // rolled brim edge
      break;
    }
  }
  return grp;
};
