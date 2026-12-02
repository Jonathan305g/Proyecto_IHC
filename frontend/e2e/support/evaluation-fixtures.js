import { createRequire } from 'node:module'
import { setupReview, loginReview } from './sprint3-fixtures.js'
const require = createRequire(import.meta.url)
const { CRITERIOS, METODOS, SUS_PREGUNTAS } = require('../../../backend/dist/evaluacion/catalogo')
const { renderPrototipo } = require('../../../backend/dist/evaluacion/prototipo')
const capId = '55874416-840c-4e4c-a86c-2a4660e612fe',
  protoId = '597cb114-9209-4208-8db7-c68572040648'
const pixel =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg=='
const makeRow = (codigo, i) => ({
  id: String(i + 1),
  estudio_id: '1',
  plan_id: '1',
  codigo,
  definicion: CRITERIOS.find((c) => c.codigo === codigo),
  estado: 'pendiente',
  tarea_id: null,
  evidencia: '',
  observacion: '',
  mejora: '',
  criterio_aceptacion: '',
  severidad: 0,
  captura_ids: [],
  resultado_ids: [],
  propuesta_ia: null,
  revisado_en: null,
  historia_id: null,
})
const specification = {
  titulo: 'Reserva clara',
  resumen: 'El formulario explica cada campo y confirma la reserva.',
  acento: 'azul',
  pantallas: [
    {
      id: 'reservar',
      titulo: 'Confirmar reserva',
      descripcion: 'Comprueba los datos antes de continuar.',
      campos: [
        {
          etiqueta: 'Correo de confirmación',
          tipo: 'email',
          ayuda: 'Escribe un correo válido para recibir la confirmación.',
          requerido: true,
          opciones: [],
        },
      ],
      tarjetas: [],
      columnas: [],
      filas: [],
      accion: 'Confirmar reserva',
      confirmacion: 'Reserva registrada en la propuesta.',
    },
    {
      id: 'consultar',
      titulo: 'Consultar reserva',
      descripcion: 'Consulta la información registrada.',
      campos: [],
      tarjetas: [{ titulo: 'Estado', texto: 'Reserva confirmada.' }],
      columnas: [],
      filas: [],
      accion: 'Actualizar estado',
      confirmacion: 'Información actualizada.',
    },
  ],
  mejoras_aplicadas: [
    { codigo: 'N02', cambio: 'Se explica qué dato se espera y se muestra una confirmación.' },
  ],
}
export async function setupEvaluation(page, options = {}) {
  await setupReview(page)
  const study = {
    id: '1',
    plan_id: '1',
    nombre: 'Revisión del formulario',
    interfaz: 'Portal de reserva de salas',
    contexto: 'Estudiantes que reservan desde un teléfono móvil.',
    referencia: '',
    metodos: ['nielsen', 'accesibilidad', 'gestalt'],
    version: 1,
    trabajo_id: null,
    filas: ['N02', 'N08', 'A07', 'G01'].map(makeRow),
    capturas: options.capture
      ? [{ id: capId, titulo: 'Formulario de reserva', mime: 'image/png', tamano_bytes: 68 }]
      : [],
    tareas: [{ id: '4', titulo: 'Confirmar reserva' }],
    resultados: [{ id: '10', tarea_id: '4', titulo: 'Confirmar reserva' }],
    prototipos: [],
    ejecuciones: [],
  }
  if (options.reviewed)
    Object.assign(study.filas[0], {
      estado: 'no_cumple',
      evidencia: 'La captura no explica el campo.',
      observacion: 'Falta una etiqueta clara.',
      mejora: 'Añadir etiqueta y confirmación visible.',
      criterio_aceptacion: 'El campo explica qué dato se debe introducir.',
      severidad: 2,
      revisado_en: '2026-11-30T15:00:00Z',
      captura_ids: study.capturas.map((c) => c.id),
    })
  const state = {
    study,
    items: [study],
    calls: [],
    failSave: Boolean(options.failSave),
    analysisCalls: 0,
    prototypeCalls: 0,
    historyCalls: 0,
    questionnaire: {
      id: '1',
      estado: 'cerrada',
      participante_codigo: 'P-01',
      sus: Array(10).fill(null),
      seq: [],
      version: 0,
      sus_puntuacion: null,
    },
  }
  function totals() {
    const f = study.filas,
      c = (s) => f.filter((r) => r.estado === s).length
    study.resumen = {
      total: f.length,
      aplicables: f.length - c('no_aplica'),
      comprobados: c('cumple') + c('no_cumple'),
      pendiente: c('pendiente'),
      no_cumple: c('no_cumple'),
      no_verificable: c('no_verificable'),
      no_aplica: c('no_aplica'),
    }
  }
  totals()
  const questionnaire = () => ({
    sesiones: [state.questionnaire],
    resultados: [{ id: '10', sesion_id: '1', tarea_id: '4', titulo: 'Confirmar reserva' }],
    resumen: {
      sus_n: state.questionnaire.sus_puntuacion === null ? 0 : 1,
      sus_promedio: state.questionnaire.sus_puntuacion,
      seq_n: state.questionnaire.seq.length,
      seq_promedio: state.questionnaire.seq[0]?.puntuacion ?? null,
    },
  })
  await page.route('**/api/**', async (route) => {
    const req = route.request(),
      u = new URL(req.url()),
      method = req.method(),
      pathname = u.pathname
    if (
      pathname !== '/api/metodos-evaluacion' &&
      !/\/evaluaciones(?:\/|$)|\/cuestionarios(?:\/|$)/.test(pathname)
    )
      return route.fallback()
    const b =
      req.postData() && !(req.headers()['content-type'] || '').includes('multipart/')
        ? req.postDataJSON()
        : null
    state.calls.push({ path: pathname, method, body: b })
    const reply = (json, status = 200) => route.fulfill({ status, json })
    if (pathname === '/api/metodos-evaluacion')
      return reply({ metodos: METODOS, criterios: CRITERIOS, sus_preguntas: SUS_PREGUNTAS })
    if (pathname === '/api/planes/2/evaluaciones') return reply([])
    if (pathname === '/api/planes/1/cuestionarios') return reply(questionnaire())
    if (pathname === '/api/planes/1/cuestionarios/1' && method === 'PUT') {
      Object.assign(state.questionnaire, b, { version: state.questionnaire.version + 1 })
      state.questionnaire.sus_puntuacion = b.sus.some((x) => x === null)
        ? null
        : b.sus.reduce((s, n, i) => s + (i % 2 ? 5 - n : n - 1), 0) * 2.5
      return reply(questionnaire())
    }
    if (pathname === '/api/planes/1/evaluaciones' && method === 'GET') return reply(state.items)
    if (pathname === '/api/planes/1/evaluaciones' && method === 'POST') {
      const s = {
        ...study,
        ...b,
        id: '2',
        version: 1,
        capturas: [],
        prototipos: [],
        filas: study.filas.filter((f) => b.metodos.includes(f.definicion.metodo)),
        resumen: study.resumen,
      }
      state.items.push(s)
      return reply(s, 201)
    }
    const m = pathname.match(/^\/api\/planes\/1\/evaluaciones\/(\d+)(?:\/(.*))?$/)
    if (!m) return reply({ message: 'Evaluación no disponible' }, 404)
    const s = state.items.find((x) => x.id === m[1]),
      suffix = m[2] || ''
    if (!s) return reply({ message: 'Evaluación no disponible' }, 404)
    if (!suffix && method === 'GET') {
      totals()
      return reply(s)
    }
    if (!suffix && method === 'PUT') {
      Object.assign(s, b, { version: s.version + 1 })
      return reply(s)
    }
    if (suffix === 'capturas' && method === 'POST') {
      const title =
        req.postData()?.match(/name="titulo"\r\n\r\n([^\r]+)/)?.[1] || 'Captura guardada'
      s.capturas.push({ id: capId, titulo: title, mime: 'image/png', tamano_bytes: 68 })
      s.version++
      return reply(s, 201)
    }
    if (suffix === `capturas/${capId}` && method === 'GET')
      return reply({ titulo: 'Formulario', mime: 'image/png', base64: pixel })
    const f = suffix.match(/^filas\/(\d+)(\/historia)?$/)
    if (f) {
      const row = s.filas.find((x) => x.id === f[1])
      if (f[2]) {
        state.historyCalls++
        row.historia_id = '1'
        s.version++
        return reply({ historia_id: '1', reutilizada: false }, 201)
      }
      if (state.failSave) {
        state.failSave = false
        return reply({ message: 'No se pudo guardar por conexión.' }, 503)
      }
      Object.assign(row, b, { revisado_en: new Date().toISOString() })
      s.version++
      totals()
      return reply(s)
    }
    if (suffix === 'analizar') {
      state.analysisCalls++
      b.codigos.forEach((code) => {
        s.filas.find((f) => f.codigo === code).propuesta_ia = {
          codigo: code,
          estado: code === 'A07' ? 'no_verificable' : 'no_cumple',
          observacion: 'El formulario no explica el dato que espera.',
          mejora: 'Añadir una etiqueta e instrucciones.',
          severidad: code === 'A07' ? 0 : 2,
          captura_ids: [capId],
          propuesto_en: new Date().toISOString(),
        }
      })
      s.version++
      return reply({ operacion: 'analizar', modelo: 'gemini-test', criterios: b.codigos })
    }
    if (suffix === 'prototipos' && method === 'POST') {
      state.prototypeCalls++
      s.prototipos.unshift({
        id: protoId,
        version_fuente: s.version,
        modelo: 'gemini-test',
        creado_en: '2026-11-30T16:00:00Z',
      })
      s.version++
      return reply({ prototipo_id: protoId })
    }
    if (suffix === `prototipos/${protoId}`)
      return reply({
        id: protoId,
        modelo: 'gemini-test',
        creado_en: '2026-11-30T16:00:00Z',
        version_fuente: s.version - 1,
        fuentes: [{ codigo: 'N02' }],
        especificacion: specification,
        html: renderPrototipo(specification),
      })
    if (suffix === `prototipos/${protoId}/html`)
      return route.fulfill({ contentType: 'text/html', body: renderPrototipo(specification) })
    if (suffix === `prototipos/${protoId}/json`) return reply({ especificacion: specification })
    if (suffix.startsWith('exportar/'))
      return route.fulfill({
        contentType: suffix.endsWith('pdf') ? 'application/pdf' : 'text/plain',
        body: suffix.endsWith('pdf')
          ? '%PDF-1.7\nfixture de descarga'
          : 'Evaluación de interfaz\nN02;Mejora revisada;Falta etiqueta',
      })
    return reply({ message: 'Ruta no prevista: ' + suffix }, 501)
  })
  return state
}
export { loginReview as loginEvaluation }
