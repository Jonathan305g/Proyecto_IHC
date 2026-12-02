const fs = require('node:fs')
const path = require('node:path')
const { construirPrototipoLocal, validarPrototipo, renderPrototipo } = require('../dist/evaluacion/prototipo')
const filas = [
  { codigo: 'N06', mejora: 'Etiquetas visibles en el selector de orden y en Limpiar filtros.' },
  { codigo: 'N08', mejora: 'Total general separado del contador de coincidencias de búsqueda.' },
  { codigo: 'N10', mejora: 'Orientación en estados vacíos y total no disponible hasta seleccionar una orden.' },
]
const spec = validarPrototipo(construirPrototipoLocal({ interfaz: 'IA AutoSolución - Autotrónica Diego Acosta' }, filas), filas.map(f => f.codigo))
const destination = path.join(__dirname, '../../docs/evaluacion/ejemplos')
fs.mkdirSync(destination, { recursive: true })
fs.writeFileSync(path.join(destination, 'Autosolucion_Interfaz_Mejorada.html'), renderPrototipo(spec))
console.log('HTML de ejemplo exportado desde el mismo renderizador de la aplicación.')
