// stick3DD (Capítulo 9): puesto del pueblo con toldo.
import base from './town-stall.js'
export default { ...base, build: (o) => base.build({ ...o, what: 'bakery' }) }
