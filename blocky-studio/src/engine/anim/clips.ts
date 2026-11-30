// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
    // stick3DD: balanceo real al caminar (rebote, cabeza que se mece, torso apenas inclinado)
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.12, ease: "sine" }, { f: 10, v: 0, ease: "sine" }, { f: 15, v: 0.12, ease: "sine" }, { f: 20, v: 0, ease: "sine" }],
    headRoll: [{ f: 0, v: -4 }, { f: 10, v: 4, ease: "sine" }, { f: 20, v: -4, ease: "sine" }],
    torsoPitch: [{ f: 0, v: 4 }],
  },
});
// stick3DD (2026-11-30): acciones con brazos, cabeza y torso articulados
clips.add("scribble", {   // tachar / escribir: el brazo va y viene sobre la superficie, la cabeza mira
  loop: true, period: 8,
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 80 }, { f: 4, v: 100, ease: "sine" }, { f: 8, v: 80, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 10 }, { f: 2, v: 35, ease: "sine" }, { f: 6, v: 5, ease: "sine" }, { f: 8, v: 10, ease: "sine" }],
    headPitch: [{ f: 0, v: 12 }], headYaw: [{ f: 0, v: -10 }], torsoPitch: [{ f: 0, v: 8 }],
  },
});
clips.add("shakeHands", {   // sacudir a alguien con las dos manos
  loop: true, period: 6,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 80 }, { f: 3, v: 98, ease: "sine" }, { f: 6, v: 80, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: 8 }]), torsoPitch: [{ f: 0, v: 10 }, { f: 3, v: 16, ease: "sine" }, { f: 6, v: 10, ease: "sine" }],
    headPitch: [{ f: 0, v: 6 }],
  },
});
clips.add("swingStrike", {   // golpe con barra en arco: sube por encima de la cabeza y baja de golpe
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 8, v: 175, ease: "smooth" }, { f: 12, v: 178 }, { f: 15, v: 45, ease: "snap" }, { f: 30, v: 40 }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 8, v: 12 }, { f: 15, v: 4, ease: "snap" }]),
    torsoPitch: [{ f: 0, v: 0 }, { f: 8, v: -12, ease: "smooth" }, { f: 15, v: 22, ease: "snap" }, { f: 30, v: 14, ease: "settle" }],
    headPitch: [{ f: 0, v: 0 }, { f: 8, v: -12 }, { f: 15, v: 14, ease: "snap" }],
  },
});
clips.add("lookBack", {   // mira hacia atrás desesperado tratando de alcanzar algo en su espalda
  loop: true, period: 16,
  tracks: {
    headYaw: [{ f: 0, v: 60 }, { f: 8, v: 75, ease: "sine" }, { f: 16, v: 60, ease: "sine" }], headPitch: [{ f: 0, v: -8 }],
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 8, v: 165, ease: "sine" }, { f: 16, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: -40 }, { f: 8, v: -55, ease: "sine" }, { f: 16, v: -40, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 40 }], "R.shoulderRoll": [{ f: 0, v: 25 }],
    torsoPitch: [{ f: 0, v: -6 }, { f: 8, v: -2, ease: "sine" }, { f: 16, v: -6, ease: "sine" }],
  },
});
clips.add("flinch", {   // susto: echa el torso y la cabeza hacia atrás, brazos al pecho
  tracks: {
    torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: -14, ease: "snap" }, { f: 12, v: -8, ease: "settle" }],
    headPitch: [{ f: 0, v: 0 }, { f: 3, v: -12, ease: "snap" }],
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: 70, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 3, v: -10, ease: "snap" }]),
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
