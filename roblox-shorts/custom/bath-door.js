// stick3DD (Capítulo 3): la puerta del baño de la habitación 404 (por debajo de ella Sticky desliza el comprobante).
// Uso: "has": [{ "thing": "bath door", "at": [x, z], "facing": "camera" }]
import { buildDoor, updateDoor } from './hotel-door.js'
export default {
  kind: 'thing',
  build: (o) => buildDoor({ label: 'BAÑO', color: '#e8e2d4', frame: '#8a6a4a', ...o }),
  update: (root, o) => updateDoor(root, { ...o, brick: false, change: null }),
}
