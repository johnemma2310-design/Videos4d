import base from './town-stall.js'
export default { ...base, build: (o) => base.build({ ...o, what: 'pillow' }) }
