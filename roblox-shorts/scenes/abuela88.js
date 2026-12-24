// Largo 27 dic (plan de 38 días): ¿Qué pasaría si tu abuela fuera la ladrona más buscada del mundo? Datos y voces en
// abuela88_datos.js (generado por animacion-stick/ilustrado/datos/largo04/guion_hacer_largo04.py). Cámara: cine/narrador.js
import DATOS from './abuela88_datos.js'
import { narrador, ABUELA } from '../cine/narrador.js'
import { INSERTOS_ABUELA } from '../cine/insertos_abuela.js'

const COLOR = { abuela: '#d8a0ff', rosa: '#d8a0ff', flor: '#ffd23a', florecita: '#ffd23a', ladrona: '#ff7a6a', interpol: '#ff7a6a', capitan: '#5ac8ff', boveda: '#bfe8ff', huellas: '#5ac8ff', empanadas: '#f2b230' }

export default narrador(DATOS, {
  etiqueta: 'MI ABUELA, LA MÁS BUSCADA',
  colores: COLOR,
  elenco: { A: ['Abuela Rosa', ABUELA] },
  insertos: INSERTOS_ABUELA,
  pizarra: () => ['¿QUIÉN', 'ES R?'],
})
