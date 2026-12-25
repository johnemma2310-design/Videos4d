// Remaster de ep025 en la animación nueva: ¿Qué pasaría si la Luna desapareciera esta noche? Datos y voces en luna25_datos.js
// (generado por animacion-stick/ilustrado/datos/rem25/guion_hacer_rem25.py). Escenarios propios en cine/sets_luna.js (balcón,
// muelle con marea, observatorio, cerro, noticiero, cocina de la abuela, cuarto de Sticky y planetario); insertos en cine/insertos_luna.js.
import DATOS from './luna25_datos.js'
import { narrador } from '../cine/narrador.js'
import { INSERTOS_LUNA } from '../cine/insertos_luna.js'
import { SETS_LUNA } from '../cine/sets_luna.js'

const RIOS = { nombre: 'rios', piel: '#b8845a', cuerpo: '#eef2f6', bata: true, pantalon: '#2a3a5a', pelo: 'corto', pelo_color: '#c8c8d0', gafas: true, alto: 1.02, ancho: 1.05 }
const BETO = { nombre: 'beto', piel: '#a86a44', cuerpo: '#f2c230', pantalon: '#2a4a6a', zapato: '#1a1a1a', pelo: 'corto', pelo_color: '#3a2a20', alto: 1.04, ancho: 1.2 }
const ABUELA = { nombre: 'abuela', piel: '#e2b48c', cuerpo: '#3a8a7a', pantalon: '#5a3a5a', pelo: 'cola', pelo_color: '#e4e4ea', gafas: true, alto: 0.88 }
const REPORTERA = { nombre: 'reportera', piel: '#d8a47a', cuerpo: '#c8322c', pantalon: '#2a2a3a', pelo: 'cola', pelo_color: '#5a3018', alto: 0.98 }
const SURFISTA = { nombre: 'surfista', piel: '#c98d5e', cuerpo: '#3ab0a0', pantalon: '#f2c230', pelo: 'puntas', pelo_color: '#f2d080', alto: 1.0 }
const COLOR = { luna: '#ffe9a0', marea: '#5ac8ff', mareas: '#5ac8ff', mar: '#5ac8ff', beto: '#f2c230', rios: '#ffffff', abuela: '#8affd8', eclipse: '#ffd23a', eclipses: '#ffd23a', invierno: '#a8d8ff', tortuguitas: '#8aff6a', corales: '#ff9ad0', venus: '#ffe9a0', lucho: '#5ac8ff' }

export default narrador(DATOS, {
  etiqueta: 'LA NOCHE SIN LUNA',
  colores: COLOR,
  elenco: { R: ['Astrónomo Ríos', RIOS], B: ['Tío Beto', BETO], A: ['Abuela', ABUELA], Q: ['Reportera', REPORTERA], F: ['Surfista', SURFISTA] },
  insertos: INSERTOS_LUNA,
  sets: SETS_LUNA,
})
