// Largo 26 dic (plan de 38 días): ¿Qué pasaría si todo el mundo dejara de envejecer… menos tú? Datos y voces en
// vida18_datos.js (generado por animacion-stick/ilustrado/datos/largo03/guion_hacer_largo03.py). Cámara: cine/narrador.js
import DATOS from './vida18_datos.js'
import { narrador, ABUELA, DOCTOR } from '../cine/narrador.js'
import { INSERTOS_VIDA } from '../cine/insertos_vida.js'

const COLOR = { años: '#ffd23a', anos: '#ffd23a', dieciocho: '#ffd23a', nadie: '#ff7a6a', menos: '#8dff5a', telomero: '#5ac8ff', telomeros: '#5ac8ff', medusa: '#ff9ad0', abuela: '#d8a0ff', velas: '#ffb030', vela: '#ffb030', tomas: '#9ad0ff' }

export default narrador(DATOS, {
  etiqueta: 'NADIE ENVEJECE… MENOS TÚ',
  colores: COLOR,
  elenco: { P: ['Doctor Méndez', DOCTOR], A: ['Abuela Rosa', ABUELA] },
  insertos: INSERTOS_VIDA,
  viejo: true,
  contador: (v) => ['TU EDAD', `${v.d} AÑOS`],
  pizarra: (v) => (v.d ? ['TENGO', `${v.d}`] : ['FELIZ', '18']),
})
