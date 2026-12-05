// stick3DD: vuelve a un personaje gris como una foto vieja, de los pies a la cabeza y con un borde que brilla.
// const g = gris(personaje, alto = 5.6); g(0..1) en cada cuadro (0 = a color, 1 = gris entero).
export function gris(c, alto = 5.6) {
  const u = { value: -9 }, hecho = new Map()
  const cambia = (m) => {
    if (!m.isMeshStandardMaterial) return m
    if (hecho.has(m)) return hecho.get(m)
    const n = m.clone(); hecho.set(m, n)
    n.onBeforeCompile = (s) => {
      s.uniforms.uGris = u
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAltoG;').replace('#include <project_vertex>', '#include <project_vertex>\nvAltoG = (modelMatrix * vec4(transformed, 1.)).y;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGris; varying float vAltoG;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat kG = 1. - smoothstep(uGris - .12, uGris + .05, vAltoG); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11)) * .62 + .07), kG);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. - kG * .6; totalEmissiveRadiance += vec3(.6, .7, .8) * (1. - smoothstep(0., .14, abs(vAltoG - uGris)));')
    }
    n.customProgramCacheKey = () => 'gris'; return n
  }
  c.root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(cambia) : cambia(o.material) })
  return (k) => { u.value = k <= 0 ? -9 : k >= 1 ? 99 : c.root.position.y + k * alto }
}
