// Remaster de ep022 en la animación nueva: ¿Y si cada mentira te hiciera crecer la nariz 1 cm? Datos y voces en
// nariz22_datos.js (generado por animacion-stick/ilustrado/datos/rem22/guion_hacer_rem22.py). Cámara: cine/narrador.js
import DATOS from './nariz22_datos.js'
import { narrador, ABUELA, DOCTOR } from '../cine/narrador.js'
import { LUPE } from '../cine/recorte.js'
import { INSERTOS_NARIZ } from '../cine/insertos_nariz.js'

const SOFI = { nombre: 'sofi', piel: '#f0c8a8', cuerpo: '#e05a8a', pantalon: '#3a3a6a', pelo: 'cola', pelo_color: '#8a4a20', alto: 0.92, ancho: 0.9 }
const OLGA = { ...ABUELA, nombre: 'olga', cuerpo: '#2a6a7a', pantalon: '#2a3a4a', pelo_color: '#9a9aa4', alto: 0.96 }
const MARTA = { nombre: 'marta', piel: '#c98d5e', cuerpo: '#d8a030', pantalon: '#5a3a2a', pelo: 'corto', pelo_color: '#3a2418', alto: 0.94, ancho: 1.15 }
const COLOR = { nariz: '#ffd23a', mentira: '#ff7a6a', mentiras: '#ff7a6a', centímetro: '#ffd23a', centímetros: '#ffd23a', verdad: '#8dff5a', bruno: '#f2b230', sofi: '#ff9ad0', lupe: '#5ac8ff', abuela: '#d8a0ff' }

export default narrador(DATOS, {
  etiqueta: 'CADA MENTIRA, 1 CM',
  colores: COLOR,
  elenco: { L: ['Lupe', { ...LUPE, bata: false, cuerpo: '#e8b030' }], F: ['Sofi', SOFI], O: ['Profe Olga', OLGA], D: ['Científica', { ...DOCTOR, nombre: 'cientifica', pelo: 'cola', pelo_color: '#5a3a20' }], A: ['Abuela', ABUELA], K: ['Señora Marta', MARTA] },
  insertos: INSERTOS_NARIZ,
  pizarra: () => ['MENTIRAS', 'DE HOY: 0'],
  pizarra2: () => ['TAREA', '¿QUIÉN LA HIZO?'],
})
