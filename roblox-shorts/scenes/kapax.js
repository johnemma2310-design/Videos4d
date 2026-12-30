// Short "Kapax, el hombre que nadó el Magdalena" (pedido de John, 30 dic 2026): historia real, guion propio, personaje propio.
// Datos y voces en kapax_datos.js (generado por animacion-stick/ilustrado/datos/kapax/guion_hacer_kapax.py).
// Escenarios propios en cine/sets_kapax.js (río con selva y canoas, malecón de Barranquilla con el puente, escuela rural).
import DATOS from './kapax_datos.js'
import { narrador } from '../cine/narrador.js'
import { SETS_KAPAX } from '../cine/sets_kapax.js'

const KAPAX = { nombre: 'kapax', piel: '#9a6440', cuerpo: '#9a6440', mano: '#9a6440', pantalon: '#c8402a', guarda: '#f2c230', short: true, collar: '#3a2414', cuchillo: true, pelo: 'cola', pelo_color: '#16100c' }
const NINO = { ...KAPAX, nombre: 'kapax_nino', collar: null, cuchillo: false, pelo: 'puntas', alto: 0.72, cabeza: 1.14 }
const ANA = { nombre: 'ana', piel: '#c98d5e', cuerpo: '#f4f4f0', pantalon: '#2a3a6a', zapato: '#1c1614', pelo: 'cola', pelo_color: '#2a1810', alto: 0.74, cabeza: 1.12 }
const EVA = { nombre: 'eva', piel: '#8a5a3a', cuerpo: '#f4f4f0', pantalon: '#2a3a6a', zapato: '#1c1614', pelo: 'corto', pelo_color: '#16100c', alto: 0.7, cabeza: 1.12 }

for (const v of DATOS) if (!v.cont) v.d = null   // el contador solo en las líneas que lo piden

export default narrador(DATOS, {
  etiqueta: 'KAPAX',
  colores: { kapax: '#ffd23a', magdalena: '#5ac8ff', río: '#5ac8ff', rio: '#5ac8ff', canoas: '#ffd23a', barranquilla: '#ffd23a', 'tarzán': '#8dff5a', tarzan: '#8dff5a', criollo: '#8dff5a', bosque: '#8dff5a' },
  elenco: { K: ['Kapax', KAPAX], k: ['Kapax niño', NINO], A: ['Ana', ANA], E: ['Eva', EVA] },
  sets: SETS_KAPAX,
  contador: (v) => v.cont ?? ['', ''],
})
