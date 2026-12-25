// Remaster de ep022 en la animación nueva: ¿Y si cada mentira te hiciera crecer la nariz 1 cm? Datos y voces en
// nariz22_datos.js (generado por animacion-stick/ilustrado/datos/rem22/guion_hacer_rem22.py). Cámara: cine/narrador.js
import DATOS from './nariz22_datos.js'
import { narrador, ABUELA, DOCTOR } from '../cine/narrador.js'
import { Group as THREE_Group } from 'three'
import { LUPE } from '../cine/recorte.js'
import { INSERTOS_NARIZ } from '../cine/insertos_nariz.js'
import { SETS_LUNA, COCINA_NARIZ } from '../cine/sets_luna.js'
import { caja, esfera, cil } from '../cine/toon.js'

// cocina de la casa (la del remaster de la Luna, recolor no hace falta: aquí la usa mamá) con el perro de la familia
const COCINA = {
  ...SETS_LUNA.cocina,
  marcas: { M: [6800 + 1.2, -0.9], S: [6800 - 0.7, -0.6] },
  crea(scene, x0) {
    const S = SETS_LUNA.cocina.crea(scene, x0, COCINA_NARIZ)
    const pe = new THREE_Group(); pe.position.set(2.6, 0, -0.2); pe.rotation.y = -0.6; S.g.add(pe)
    const cuerpo = esfera(pe, 0.26, '#c8843a', 0, 0.3, 0); cuerpo.scale.set(1.5, 0.95, 1.0)
    for (const [a, b] of [[0.22, 0.12], [0.22, -0.12], [-0.22, 0.12], [-0.22, -0.12]]) cil(pe, 0.06, 0.06, 0.22, '#c8843a', a, 0, b)
    S.cabeza = new THREE_Group(); S.cabeza.position.set(0.4, 0.5, 0); pe.add(S.cabeza)
    esfera(S.cabeza, 0.17, '#d8944a', 0, 0, 0); const ho = esfera(S.cabeza, 0.09, '#f0d0a0', 0.14, -0.04, 0); ho.scale.set(1.2, 0.8, 0.9); esfera(S.cabeza, 0.035, '#1a1a1a', 0.24, -0.02, 0)
    for (const z of [-0.11, 0.11]) { const o = esfera(S.cabeza, 0.07, '#7a4a1a', -0.04, 0.08, z); o.scale.set(0.6, 1.4, 0.5) }
    for (const z of [-0.06, 0.06]) esfera(S.cabeza, 0.025, '#1a1a1a', 0.12, 0.06, z)
    const cola = cil(pe, 0.03, 0.02, 0.28, '#c8843a', -0.42, 0.35, 0); cola.rotation.z = 0.9; S.cola = cola
    return S
  },
  cada(S, v, t, env, activo) { SETS_LUNA.cocina.cada?.(S, v, t, env, activo); if (!activo) return; S.cabeza.rotation.z = v.perro ? 0.45 * Math.min(1, env.raw / 0.6) : -0.25; S.cola.rotation.x = Math.sin(t * 9) * 0.5 },
}

const SOFI = { nombre: 'sofi', piel: '#f0c8a8', cuerpo: '#e05a8a', pantalon: '#3a3a6a', pelo: 'cola', pelo_color: '#8a4a20', alto: 0.92, ancho: 0.9 }
const OLGA = { ...ABUELA, nombre: 'olga', cuerpo: '#2a6a7a', pantalon: '#2a3a4a', pelo_color: '#9a9aa4', alto: 0.96 }
const MARTA = { nombre: 'marta', piel: '#c98d5e', cuerpo: '#2f7a5a', pantalon: '#3a2a3a', pelo: 'cola', pelo_color: '#2a1a12', alto: 1.02, ancho: 1.12 }   // señora adulta (antes parecía un niño)
const SENORA = { ...ABUELA, nombre: 'senora', cuerpo: '#4a6aa8', pantalon: '#3a3a4a', pelo_color: '#b8b8c0', alto: 0.9 }
const COLOR = { nariz: '#ffd23a', mentira: '#ff7a6a', mentiras: '#ff7a6a', centímetro: '#ffd23a', centímetros: '#ffd23a', verdad: '#8dff5a', bruno: '#f2b230', sofi: '#ff9ad0', lupe: '#5ac8ff', abuela: '#d8a0ff' }

export default narrador(DATOS, {
  etiqueta: 'CADA MENTIRA, 1 CM',
  colores: COLOR,
  elenco: { L: ['Lupe', { ...LUPE, bata: false, cuerpo: '#e8b030' }], F: ['Sofi', SOFI], O: ['Profe Olga', OLGA], D: ['Científica', { ...DOCTOR, nombre: 'cientifica', pelo: 'cola', pelo_color: '#5a3a20' }], A: ['Abuela', ABUELA], Q: ['Señora', SENORA], K: ['Señora Marta', MARTA] },
  insertos: INSERTOS_NARIZ,
  sets: { cocina: COCINA },
  pizarra: () => ['MENTIRAS', 'DE HOY: 0'],
  pizarra2: () => ['TAREA', '¿QUIÉN LA HIZO?'],
})
