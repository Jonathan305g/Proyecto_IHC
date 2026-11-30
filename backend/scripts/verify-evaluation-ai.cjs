const fs = require('node:fs/promises')
const path = require('node:path')
require('reflect-metadata')
const Ajv = require('ajv/dist/2020').default
const { EvaluacionIA, ESQUEMA_ANALISIS, INSTRUCCION_VISUAL } = require('../dist/evaluacion/ia')
const { CRITERIOS } = require('../dist/evaluacion/catalogo')
const {
  ESQUEMA_PROTOTIPO,
  INSTRUCCION_PROTOTIPO,
  validarPrototipo,
  renderPrototipo,
} = require('../dist/evaluacion/prototipo')
async function main() {
  if (process.argv.length === 2) {
    console.log('Preparado | Comprobacion de imagen y prototipo con Gemini.')
    console.log(
      'Ejecutar: node --env-file=backend/.env backend/scripts/verify-evaluation-ai.cjs --live'
    )
    return
  }
  if (process.argv.length !== 3 || process.argv[2] !== '--live') throw Error('Argumento invalido')
  const image = await fs.readFile(
    path.join(__dirname, '../contracts/evaluacion/interfaz-referencia.png')
  )
  const capture = '70fb4235-f6ef-4388-82f7-627e4ca06442',
    provider = new EvaluacionIA(),
    context = {
      interfaz: 'Formulario de reserva de referencia tecnica',
      contexto: 'Comprobar los contratos de imagen y propuesta visual.',
      capturas: [{ id: capture, titulo: 'Formulario de referencia' }],
    }
  const parts = (datos) => [
    { text: JSON.stringify({ ...context, datos }) },
    { text: 'Captura ' + capture },
    { inlineData: { mimeType: 'image/png', data: image.toString('base64') } },
  ]
  const visual = await provider.generar(
    INSTRUCCION_VISUAL,
    parts([CRITERIOS.find((c) => c.codigo === 'N08')]),
    ESQUEMA_ANALISIS
  )
  const valid = new Ajv({ strict: true }).compile(ESQUEMA_ANALISIS)
  if (
    !valid(visual.data) ||
    visual.data.criterios.length !== 1 ||
    visual.data.criterios[0].codigo !== 'N08' ||
    visual.data.criterios[0].captura_ids.some((id) => id !== capture)
  )
    throw Error('Contrato visual invalido')
  console.log('OK | Respuesta multimodal valida | modelo=' + visual.modelo)
  const source = {
    codigo: 'N02',
    observacion: 'El campo Datos adicionales no especifica el dato esperado.',
    mejora: 'Utilizar una etiqueta concreta e instrucciones breves.',
    criterio_aceptacion:
      'La persona puede identificar el dato requerido leyendo la etiqueta y su ayuda.',
  }
  const generated = await provider.generar(
    INSTRUCCION_PROTOTIPO,
    parts([source]),
    ESQUEMA_PROTOTIPO
  )
  const spec = validarPrototipo(generated.data, ['N02']),
    directory = path.join(__dirname, '../../verification-results/evaluacion')
  await fs.mkdir(directory, { recursive: true })
  await fs.writeFile(path.join(directory, 'propuesta-live.html'), renderPrototipo(spec))
  await fs.writeFile(
    path.join(directory, 'conexion-real.json'),
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        modelo: generated.modelo,
        imagen: 'interfaz-referencia.png',
        criterios_visuales: 1,
        pantallas: spec.pantallas.length,
        resultado: 'aprobado',
        tipo: 'Comprobacion tecnica con entrada de referencia; no es una sesion con participantes',
      },
      null,
      2
    ) + '\n'
  )
  console.log('OK | Propuesta visual valida | pantallas=' + spec.pantallas.length)
  console.log('APROBADO | Revisa verification-results/evaluacion/propuesta-live.html')
}
main().catch((error) => {
  const response = typeof error?.getResponse === 'function' ? error.getResponse() : null
  const detail =
    typeof response?.message === 'string'
      ? response.message
      : 'Revisa la configuracion, disponibilidad de Gemini y el formato de respuesta. No publiques credenciales.'
  console.error('PENDIENTE | ' + detail)
  process.exitCode = 1
})
