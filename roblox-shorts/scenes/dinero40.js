// Largo 2D del plan de 38 días, 25 dic: "¿Qué pasaría si tu dinero se duplicara cada día?" (18-22 min, tú eres Sticky).
// Las líneas (lugar, personajes, caras, celular, insertos, día) salen de animacion-stick/ilustrado/datos/largo02/guion_hacer_largo02.py
// → scenes/dinero40_datos.js. Los planos los elige cine/narrador.js.
import DATOS from './dinero40_datos.js'
import { narrador } from '../cine/narrador.js'
const COLOR = { peso: '#8dff5a', pesos: '#8dff5a', millonario: '#8dff5a', millones: '#8dff5a', dinero: '#8dff5a', plata: '#8dff5a', billetes: '#8dff5a', doble: '#ffd23a', duplica: '#ffd23a', duplicando: '#ffd23a',
  medianoche: '#8fd8ff', tito: '#ff9a3a', lupe: '#8fd8ff', bruno: '#ff9a3a', policia: '#ff5a5a', falso: '#ff5a5a', serie: '#ff5a5a', numero: '#ff5a5a', inflacion: '#ff5a5a', cero: '#ff5a5a', mama: '#ff9ad0', banco: '#8fd8ff', exponencial: '#b89aff', piramide: '#ff5a5a', tuyo: '#ffd23a' }
export default narrador(DATOS, { etiqueta: 'TU DINERO × 2 CADA DÍA', colores: COLOR, dinero: (d) => (d >= 41 ? 0 : 2 ** (d - 1)) })
