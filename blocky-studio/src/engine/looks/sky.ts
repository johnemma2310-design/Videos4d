import * as THREE from "three";

export interface SkyParams {
  top: string;
  horizon: string;
  /** elevation (sin of angle, 0..1) at which the gradient reaches the top colour */
  gradientHeight: number;
  /** bright haze band hugging the horizon */
  haze: string;
  hazeHeight: number;
  cloudLight: string;
  cloudDark: string;
  /** 0 = clear, 1 = overcast */
  cloudCover: number;
  cloudScale: number;
  cloudSeed: number;
  /** stick3DD: night extras. stars 0..1 (density/brightness); moon = direction [x, y, z] it is seen in */
  stars?: number;
  moon?: [number, number, number];
  moonSize?: number;
}

/** Procedural sky dome: vertical gradient + horizon haze + fBm clouds projected on a flat cloud layer. */
export function buildSky(p: SkyParams, radius = 9000): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(p.top) },
      uHorizon: { value: new THREE.Color(p.horizon) },
      uHaze: { value: new THREE.Color(p.haze) },
      uCloudLight: { value: new THREE.Color(p.cloudLight) },
      uCloudDark: { value: new THREE.Color(p.cloudDark) },
      uGradientHeight: { value: p.gradientHeight },
      uHazeHeight: { value: p.hazeHeight },
      uCover: { value: p.cloudCover },
      uScale: { value: p.cloudScale },
      uSeed: { value: p.cloudSeed },
      uStars: { value: p.stars ?? 0 },
      uMoonDir: { value: new THREE.Vector3(...(p.moon ?? [0, -1, 0])).normalize() },
      uMoonOn: { value: p.moon ? 1 : 0 },
      uMoonSize: { value: p.moonSize ?? 0.045 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 mv = modelViewMatrix * vec4(position, 0.0);   // rotate only: the dome follows the camera
        gl_Position = projectionMatrix * vec4(mv.xyz, 1.0);
        gl_Position.z = gl_Position.w;                      // push to the far plane
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform vec3 uTop, uHorizon, uHaze, uCloudLight, uCloudDark;
      uniform float uGradientHeight, uHazeHeight, uCover, uScale, uSeed, uStars, uMoonOn, uMoonSize;
      uniform vec3 uMoonDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float a = 0.5, s = 0.0;
        for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
        return s;
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 col = mix(uHorizon, uTop, smoothstep(0.0, uGradientHeight, h));
        if (uStars > 0.0) {                       // stars: sparse twinkle-free points, fading toward the horizon
          vec2 sp = d.xz / (d.y + 0.35) * 260.0;
          float s = hash(floor(sp));
          vec2 f = fract(sp) - 0.5;
          float star = step(1.0 - 0.014 * uStars, s) * smoothstep(0.42, 0.0, length(f));
          col += vec3(0.95, 0.97, 1.0) * star * (0.6 + 0.8 * hash(floor(sp) + 3.1)) * smoothstep(0.05, 0.3, h);
        }
        if (uMoonOn > 0.5) {                      // moon disc with a soft glow and two faint craters
          float a = acos(clamp(dot(d, uMoonDir), -1.0, 1.0));
          float disc = smoothstep(uMoonSize, uMoonSize * 0.93, a);
          float crater = smoothstep(uMoonSize * 0.3, uMoonSize * 0.22, length(d.xz - uMoonDir.xz - vec2(0.012, 0.008)) )
                       + smoothstep(uMoonSize * 0.22, uMoonSize * 0.15, length(d.xz - uMoonDir.xz + vec2(0.014, 0.004)));
          col += vec3(0.55, 0.62, 0.8) * exp(-a / (uMoonSize * 2.5)) * 0.5;
          col = mix(col, vec3(0.97, 0.96, 0.88) - crater * 0.08, disc);
        }
        if (uCover > 0.0) {
          vec2 p = d.xz / (d.y + 0.12) * uScale + uSeed;
          float n = fbm(p);
          float edge = 1.0 - uCover;
          float c = smoothstep(edge - 0.12, edge + 0.18, n) * smoothstep(0.0, 0.05, d.y);
          float shade = smoothstep(0.2, 0.9, fbm(p * 2.3 + 5.0));
          col = mix(col, mix(uCloudDark, uCloudLight, shade), c);
        }
        col = mix(uHaze, col, smoothstep(0.0, uHazeHeight, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  return mesh;
}
