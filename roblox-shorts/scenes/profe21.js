// Remaster de ep021 en la animación nueva: ¿Y si despertaras siendo el profesor de tu propia clase? Datos y voces en
// profe21_datos.js (generado por animacion-stick/ilustrado/datos/rem21/guion_hacer_rem21.py). Cámara: cine/narrador.js
import DATOS from './profe21_datos.js'
import { narrador, BRUNO, ABUELA } from '../cine/narrador.js'
import { CHICO, LUPE } from '../cine/recorte.js'
import { INSERTOS_PROFE } from '../cine/insertos_profe.js'

const SOFI = { nombre: 'sofi', piel: '#f0c8a8', cuerpo: '#e05a8a', pantalon: '#3a3a6a', pelo: 'cola', pelo_color: '#8a4a20', alto: 0.92, ancho: 0.9 }
const TOMAS = { ...CHICO, nombre: 'tomas', piel: '#c98d5e', cuerpo: '#4ab04a', pelo: 'corto', pelo_color: '#1a1a1a', alto: 0.9 }
const OLGA = { ...ABUELA, nombre: 'olga', cuerpo: '#2a6a7a', pantalon: '#2a3a4a', pelo_color: '#9a9aa4', alto: 0.96 }
const JULIO = { nombre: 'julio', piel: '#d8a47a', cuerpo: '#8a6a4a', corbata: '#2a4a8a', pantalon: '#3a3a44', pelo: 'corto', pelo_color: '#6a6a6a', gafas: true, alto: 1.02, ancho: 1.1 }
const COLOR = { profe: '#ffd23a', examen: '#ff7a6a', bruno: '#f2b230', lupe: '#5ac8ff', sofi: '#ff9ad0', 'tomás': '#8dff5a', olga: '#d8b0ff', gracias: '#ffd23a', planta: '#8dff5a' }

export default narrador(DATOS, {
  etiqueta: 'HOY EL PROFE ERES TÚ',
  colores: COLOR,
  elenco: { B: ['Bruno', BRUNO], L: ['Lupe', { ...LUPE, bata: false, cuerpo: '#e8b030' }], F: ['Sofi', SOFI], T: ['Tomás', TOMAS], O: ['Profe Olga', OLGA], J: ['Profe Julio', JULIO] },
  insertos: INSERTOS_PROFE,
  viejo: { corbata: '#b71c1c', cuerpo: '#e8eef6', rayas: null },
  pizarra: () => ['CORREGIR', '40 CUADERNOS'],
  pizarra2: (v) => v.piz ?? ['MARTES', 'CIENCIAS'],
})
