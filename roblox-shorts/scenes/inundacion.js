// Short "Solo cabía uno más" (pedido de John, 28 dic 2026): el río se mete al barrio, Sticky rescata a los vecinos en el bote de
// Don Ramón, se baja para que quepa la niña y la corriente se lo lleva; un mes después la niña destapa su estatua en la plaza.
// Datos y voces en inundacion_datos.js (generado por animacion-stick/ilustrado/datos/inundacion/guion_hacer_inundacion.py).
// Escenarios propios en cine/sets_inundacion.js (calle inundada de noche y plaza de día).
import DATOS from './inundacion_datos.js'
import { narrador } from '../cine/narrador.js'
import { SETS_INUNDACION } from '../cine/sets_inundacion.js'

const NINA = { nombre: 'nina', piel: '#e8b48a', cuerpo: '#f2c230', pantalon: '#3a5a9a', zapato: '#d8322c', pelo: 'cola', pelo_color: '#4a2a18', alto: 0.74, cabeza: 1.12 }

export default narrador(DATOS, {
  etiqueta: 'SOLO CABÍA UNO MÁS',
  colores: { bote: '#ff5a5a', río: '#d8c8a0', rio: '#d8c8a0', bufanda: '#5ac8ff', azul: '#5ac8ff', héroe: '#ffd23a', heroe: '#ffd23a', estatua: '#ffd23a', niña: '#ffd23a', nina: '#ffd23a' },
  elenco: { N: ['Niña', NINA] },
  sets: SETS_INUNDACION,
})
