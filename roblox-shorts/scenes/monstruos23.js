// Remaster de ep023 en la animación nueva: ¿Y si tú fueras el único humano en un hospital de monstruos? Datos y voces en
// monstruos23_datos.js (generado por animacion-stick/ilustrado/datos/rem23/guion_hacer_rem23.py). Cámara: cine/narrador.js
import DATOS from './monstruos23_datos.js'
import { narrador } from '../cine/narrador.js'
import { INSERTOS_MONSTRUOS } from '../cine/insertos_monstruos.js'

const BUBO = { nombre: 'bubo', piel: '#8e6fd8', mano: '#8e6fd8', cuerpo: '#b39ddb', pantalon: '#5e35b1', zapato: '#311b92', cuernos: 1, manchas: '#6a4ab8', ancho: 1.3, alto: 1.12 }
const MOCO = { nombre: 'moco', piel: '#9ccc65', mano: '#9ccc65', cuerpo: '#7cb342', pantalon: '#558b2f', zapato: '#33691e', antenas: true, alto: 0.98 }
const PIPO = { nombre: 'pipo', piel: '#4fc3f7', mano: '#4fc3f7', cuerpo: '#ffb74d', pantalon: '#0277bd', zapato: '#01579b', ojo3: 'abierto', cuernos: 0.4, alto: 0.74, ancho: 0.9 }
const NOCTIS = { nombre: 'noctis', piel: '#cfd8dc', mano: '#cfd8dc', cuerpo: '#4a148c', bata: true, pantalon: '#212121', zapato: '#111111', pelo: 'cola', pelo_color: '#1a1a1a', colmillos: true, orejas: true, alto: 1.06 }
const SEPIA = { nombre: 'sepia', piel: '#e8eef4', mano: '#e8eef4', cuerpo: '#e8eef4', pantalon: '#c8d0d8', camaleon: true, alto: 0.92 }
const COLOR = { humano: '#ffd23a', monstruos: '#8dff5a', bubo: '#d8b0ff', moco: '#8dff5a', pipo: '#5ac8ff', noctis: '#ff7a6a', sepia: '#ff9ad0', corazones: '#ff7a6a', azul: '#5ac8ff' }

export default narrador(DATOS, {
  etiqueta: 'EL ÚNICO HUMANO DEL HOSPITAL',
  colores: COLOR,
  elenco: { U: ['Bubo', BUBO], C: ['Moco', MOCO], I: ['Pipo', PIPO], V: ['Dra. Noctis', NOCTIS], E: ['Sepia', SEPIA] },
  insertos: INSERTOS_MONSTRUOS,
  viejo: { cuerpo: '#3ab0a0', rayas: null },
  camas: { cuarto_h: { cab: [4400 - 1.3, 1.0, -3.9], dir: [0, 1], cam: [4400 - 1.3 + 2.2, 2.45, -2.75], mira: [4400 - 1.3, 0.9, -3.35], color: '#ff9ad0' } },   // la cama de Pipo
})
