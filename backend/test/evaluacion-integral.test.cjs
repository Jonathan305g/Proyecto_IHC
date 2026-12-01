const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const { fixture } = require('./helpers/sprint4.cjs')
const { EvaluacionIA } = require('../dist/evaluacion/ia')
const { CRITERIOS, puntuacionSUS } = require('../dist/evaluacion/catalogo')
const { resumenMatriz } = require('../dist/evaluacion/evaluacion.service')
const { validarPrototipo, renderPrototipo } = require('../dist/evaluacion/prototipo')
const { cuestionario, validarImagen } = require('../dist/evaluacion/validacion')
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==',
  'base64'
)
const proto = (codes = ['N02']) => ({
  titulo: 'Reserva de sala',
  resumen: 'Una confirmación visible y campos con instrucciones.',
  acento: 'azul',
  pantallas: [
    {
      id: 'reserva',
      titulo: 'Confirmar reserva',
      descripcion: 'Revisa los datos y confirma.',
      campos: [
        {
          etiqueta: 'Correo de confirmación',
          tipo: 'email',
          ayuda: 'Introduce una dirección de correo válida.',
          requerido: true,
          opciones: [],
        },
      ],
      tarjetas: [{ titulo: 'Sala elegida', texto: 'Comprueba la fecha y la hora.' }],
      columnas: ['Paso', 'Estado'],
      filas: [['Datos', 'Pendiente']],
      accion: 'Confirmar reserva',
      confirmacion: 'La reserva quedó registrada en esta propuesta.',
    },
  ],
  mejoras_aplicadas: codes.map((codigo) => ({
    codigo,
    cambio: 'Se hace visible la confirmación y se explica el campo.',
  })),
})
const envelope = (data) =>
  new Response(
    JSON.stringify({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(data) }] } }],
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
const row = (version, capture, extra = {}) => ({
  version,
  estado: 'no_cumple',
  tarea_id: null,
  evidencia: 'Captura del formulario: falta una etiqueta visible.',
  observacion: 'El campo no explica qué dato debe ingresarse.',
  mejora: 'Añadir una etiqueta visible y una ayuda.',
  criterio_aceptacion: 'El campo presenta una etiqueta visible y una instrucción.',
  severidad: 2,
  captura_ids: capture ? [capture] : [],
  resultado_ids: [],
  ...extra,
})
test('Evaluacion: SUS de referencia, ausencias y denominadores de la matriz', () => {
  assert.equal(new Set(CRITERIOS.map((c) => c.codigo)).size, 55)
  assert.equal(puntuacionSUS([4, 2, 5, 1, 3, 3, 4, 1, 3, 1]), 77.5)
  assert.equal(puntuacionSUS([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100)
  assert.equal(puntuacionSUS([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0)
  assert.equal(puntuacionSUS(Array(10).fill(3)), 50)
  assert.equal(puntuacionSUS([1, 2, 3, null, 4, 3, 2, 1, 5, 2]), null)
  assert.equal(resumenMatriz([]).cumplimiento_porcentaje, null)
  const r = resumenMatriz(
    ['cumple', 'no_cumple', 'no_aplica', 'no_verificable', 'pendiente'].map((estado) => ({
      estado,
    }))
  )
  assert.equal(r.cumplimiento_porcentaje, 50)
  assert.equal(r.cobertura_porcentaje, 50)
  assert.equal(r.aplicables, 4)
})
test('Evaluacion: instrumentos estrictos, imagen real y especificacion sin codigo ejecutable', () => {
  for (const input of [
    { version: 0, sus: Array(10).fill('3'), seq: [] },
    { version: 0, sus: Array(9).fill(3), seq: [] },
    { version: 0, sus: Array(10).fill(6), seq: [] },
    { version: 0, sus: Array(10).fill(null), seq: [{ tarea_id: '1', puntuacion: 0 }] },
    {
      version: 0,
      sus: Array(10).fill(null),
      seq: [
        { tarea_id: '1', puntuacion: 3 },
        { tarea_id: '1', puntuacion: 4 },
      ],
    },
  ])
    assert.throws(() => cuestionario(input))
  assert.equal(
    validarImagen({ buffer: PNG, size: PNG.length, mimetype: 'image/png' }).mime,
    'image/png'
  )
  assert.throws(() =>
    validarImagen({
      buffer: Buffer.from('<html>archivo falso</html>'),
      size: 26,
      mimetype: 'image/png',
    })
  )
  assert.throws(() => validarPrototipo({ ...proto(), html: '<script>alert(1)</script>' }, ['N02']))
  assert.throws(() => validarPrototipo(proto(['AJENO']), ['N02']))
  const evil = proto()
  evil.pantallas[0].descripcion = '<script>globalThis.inyectado=true</script>'
  const html = renderPrototipo(validarPrototipo(evil, ['N02']))
  assert.ok(html.includes('&lt;script&gt;'))
  assert.ok(!html.includes('<script>globalThis.inyectado'))
  assert.ok(html.includes("default-src 'none'"))
  assert.ok(html.includes('sha256-'))
  assert.ok(html.includes('reportValidity'))
})
test('Evaluacion IA: timeout limita incluso un transporte que no responde al aborto', async () => {
  const keys = ['IA_MODE', 'GEMINI_API_KEY', 'IA_MODEL', 'IA_TIMEOUT_MS'],
    old = keys.map((k) => process.env[k])
  Object.assign(process.env, {
    IA_MODE: 'gemini',
    GEMINI_API_KEY: 'prueba-local',
    IA_MODEL: 'gemini-test',
    IA_TIMEOUT_MS: '20',
  })
  try {
    const ia = new EvaluacionIA()
    let calls = 0
    ia.transporte = () => {
      calls++
      return new Promise(() => {})
    }
    const start = Date.now()
    await assert.rejects(
      ia.generar('Revisar', [{ text: 'Entrada de referencia' }], {}),
      /tiempo de espera/
    )
    assert.equal(calls, 1)
    assert.ok(Date.now() - start < 1000)
  } finally {
    keys.forEach((k, i) =>
      old[i] === undefined ? delete process.env[k] : (process.env[k] = old[i])
    )
  }
})
test('Evaluacion integral: API privada, SQL persistente, cuestionarios y exportaciones', async (t) => {
  const f = await fixture()
  let s, c, detail, task1, task2, session
  const prefix = () => `/planes/101/evaluaciones/${s}`
  const upload = async (buffer = PNG, mime = 'image/png', version = detail.version) => {
    const form = new FormData()
    form.append('version', String(version))
    form.append('titulo', 'Formulario de reserva')
    form.append('archivo', new Blob([buffer], { type: mime }), 'captura.png')
    const r = await fetch((await f.app.getUrl()) + '/api' + prefix() + '/capturas', {
      method: 'POST',
      headers: { Authorization: 'Bearer valid' },
      body: form,
    })
    return { status: r.status, body: await r.json() }
  }
  try {
    await t.test('autenticacion, catalogo y migracion repetible con RLS', async () => {
      assert.equal((await f.api('/metodos-evaluacion', 'GET', undefined, '')).status, 401)
      f.setEmail('otra@example.com')
      assert.equal((await f.api('/metodos-evaluacion')).status, 403)
      f.setEmail('equipo@example.com')
      const cat = await f.api('/metodos-evaluacion')
      assert.equal(cat.body.criterios.length, 55)
      assert.equal(cat.body.metodos.length, 9)
      await f.pg.exec(
        await fs.readFile(
          path.join(__dirname, '../migrations/20261130000000_evaluacion_integral.sql'),
          'utf8'
        )
      )
      assert.equal(
        (
          await f.pg.query(
            "SELECT count(*)::int n FROM pg_class WHERE relname LIKE 'evaluacion_%' AND relkind='r' AND relrowsecurity"
          )
        ).rows[0].n,
        6
      )
    })
    await t.test(
      'creacion idempotente, campos desconocidos y aislamiento entre planes',
      async () => {
        const b = {
          nombre: 'Evaluación A',
          interfaz: 'Reserva de salas',
          contexto: 'Estudiantes desde un teléfono.',
          referencia: 'https://example.edu/reserva',
          metodos: ['nielsen', 'accesibilidad'],
          solicitud_id: randomUUID(),
        }
        let r = await f.api('/planes/101/evaluaciones', 'POST', b)
        assert.equal(r.status, 201)
        s = r.body.id
        assert.equal((await f.api('/planes/101/evaluaciones', 'POST', b)).body.id, s)
        assert.equal(
          (await f.api('/planes/101/evaluaciones', 'POST', { ...b, nombre: 'Otra' })).status,
          409
        )
        assert.equal(
          (await f.api('/planes/101/evaluaciones', 'POST', { ...b, extra: true })).status,
          400
        )
        assert.equal((await f.api(`/planes/202/evaluaciones/${s}`)).status, 404)
        detail = (await f.api(prefix())).body
        assert.equal(detail.filas.length, 22)
        assert.equal(detail.resumen.comprobados, 0)
      }
    )
    await t.test(
      'captura autenticada, formato, tamanio, version y duplicado controlados',
      async () => {
        assert.equal(
          (await upload(Buffer.from('<html>no es una captura de pantalla</html>'))).status,
          400
        )
        assert.equal((await upload(Buffer.alloc(1048577))).status, 413)
        const r = await upload()
        assert.equal(r.status, 201)
        detail = r.body
        c = detail.capturas[0].id
        assert.equal((await upload()).status, 409)
        assert.equal((await upload(PNG, 'image/png', 1)).status, 409)
        assert.equal((await f.api(`/planes/202/evaluaciones/${s}/capturas/${c}`)).status, 404)
        const saved = await f.api(prefix() + '/capturas/' + c)
        assert.equal(saved.body.base64, PNG.toString('base64'))
      }
    )
    await t.test('contexto editable antes de revisar y version estricta', async () => {
      const b = {
        version: detail.version,
        nombre: 'Evaluación A revisada',
        interfaz: detail.interfaz,
        contexto: 'Estudiantes que reservan desde un móvil.',
        referencia: detail.referencia,
      }
      const r = await f.api(prefix(), 'PUT', b)
      assert.equal(r.status, 200)
      detail = r.body
      assert.equal(detail.contexto, b.contexto)
      assert.equal((await f.api(prefix(), 'PUT', b)).status, 409)
    })
    await t.test(
      'revision requiere evidencia y aceptacion; no mezcla tareas ni capturas ajenas',
      async () => {
        const r = detail.filas.find((x) => x.codigo === 'N02')
        assert.equal(
          (
            await f.api(
              prefix() + '/filas/' + r.id,
              'PUT',
              row(detail.version, c, { criterio_aceptacion: '' })
            )
          ).status,
          400
        )
        assert.equal(
          (
            await f.api(
              prefix() + '/filas/' + r.id,
              'PUT',
              row(detail.version, c, { evidencia: '' })
            )
          ).status,
          400
        )
        assert.equal(
          (await f.api(prefix() + '/filas/' + r.id, 'PUT', row(detail.version, randomUUID())))
            .status,
          400
        )
        let saved = await f.api(prefix() + '/filas/' + r.id, 'PUT', row(detail.version, c))
        assert.equal(saved.status, 200)
        detail = saved.body
        assert.equal(detail.resumen.no_cumple, 1)
        assert.ok(detail.filas.find((x) => x.id === r.id).revisado_en)
        assert.equal((await f.api(prefix() + '/filas/' + r.id, 'PUT', row(1, c))).status, 409)
        assert.equal(
          (await f.api(prefix() + '/capturas/' + c, 'DELETE', { version: detail.version })).status,
          409
        )
        assert.equal(
          (
            await f.api(prefix(), 'PUT', {
              version: detail.version,
              nombre: detail.nombre,
              interfaz: 'Otro producto',
              contexto: detail.contexto,
              referencia: detail.referencia,
            })
          ).status,
          409
        )
      }
    )
    await t.test('criterios adicionales conservan referencia y tipo de comprobacion', async () => {
      const b = {
        version: detail.version,
        titulo: 'Observación del examen',
        pregunta: '¿Se identifica la acción principal?',
        evidencia: 'Captura de la acción.',
        fuente: 'Guion del examen, criterio 1',
        comprobacion: 'visual',
      }
      const r = await f.api(prefix() + '/criterios', 'POST', b)
      assert.equal(r.status, 201)
      detail = r.body
      assert.equal(detail.filas.length, 23)
      assert.equal(
        detail.filas.find((x) => x.definicion.metodo === 'personalizado').definicion.fuente,
        b.fuente
      )
    })
    await t.test('historia desde mejora revisada es idempotente y conserva su origen', async () => {
      const r = detail.filas.find((x) => x.codigo === 'N02'),
        body = { version: detail.version, titulo: 'Etiquetar el campo', prioridad: 1, puntos: 3 }
      const one = await f.api(prefix() + '/filas/' + r.id + '/historia', 'POST', body)
      assert.equal(one.status, 201)
      const two = await f.api(prefix() + '/filas/' + r.id + '/historia', 'POST', body)
      assert.equal(two.body.historia_id, one.body.historia_id)
      assert.equal(two.body.reutilizada, true)
      const history = await f.api('/planes/101/historias/' + one.body.historia_id)
      assert.ok(history.body.descripcion.includes(`evaluación #${s}, criterio N02`))
      detail = (await f.api(prefix())).body
      assert.equal(
        (await f.api(prefix() + '/filas/' + r.id, 'PUT', row(detail.version, c))).status,
        409
      )
    })
    await t.test('SUS y SEQ corresponden a la sesion y conservan respuestas ausentes', async () => {
      await f.pg.exec("UPDATE public.planes SET estado='activo' WHERE id=101")
      task1 = (
        await f.api('/planes/101/tareas', 'POST', {
          titulo: 'Localizar sala',
          descripcion: 'Encuentra una sala',
          criterio_exito: 'Sala disponible',
          orden: 1,
        })
      ).body.tareas.find((t) => t.titulo === 'Localizar sala').id
      task2 = (
        await f.api('/planes/101/tareas', 'POST', {
          titulo: 'Confirmar',
          descripcion: 'Confirma',
          criterio_exito: 'Reserva registrada',
          orden: 2,
        })
      ).body.tareas.find((t) => t.titulo === 'Confirmar').id
      let created = await f.api('/sesiones', 'POST', {
        plan_id: '101',
        codigo_participante: 'P-Q01',
      })
      assert.equal(created.status, 201)
      session = String(created.body.id)
      assert.equal(
        (
          await f.api(`/planes/101/cuestionarios/${session}`, 'PUT', {
            version: 0,
            sus: Array(10).fill(null),
            seq: [],
          })
        ).status,
        409
      )
      await f.api('/sesiones/' + session, 'PATCH', {
        accion: 'iniciar',
        consentimiento_confirmado: true,
      })
      await f.api(`/sesiones/${session}/resultados/${task1}`, 'PUT', {
        resultado: 'sin_ayuda',
        tiempo_segundos: 20,
        errores: 0,
        observacion: 'Se localiza la sala.',
      })
      let q = await f.api(`/planes/101/cuestionarios/${session}`, 'PUT', {
        version: 0,
        sus: Array(10).fill(null),
        seq: [{ tarea_id: String(task1), puntuacion: 6 }],
      })
      assert.equal(q.status, 200)
      assert.equal(
        q.body.resumen.seq_n,
        0,
        'Las sesiones abiertas no entran al resumen de cerradas'
      )
      assert.equal(
        (
          await f.api(`/planes/101/cuestionarios/${session}`, 'PUT', {
            version: 1,
            sus: Array(10).fill(3),
            seq: [],
          })
        ).status,
        400
      )
      await f.api(`/sesiones/${session}/resultados/${task2}`, 'PUT', {
        resultado: 'con_ayuda',
        tiempo_segundos: 40,
        errores: 1,
        observacion: 'La confirmación necesitó ayuda.',
      })
      assert.equal((await f.api('/sesiones/' + session, 'PATCH', { accion: 'cerrar' })).status, 200)
      q = await f.api(`/planes/101/cuestionarios/${session}`, 'PUT', {
        version: 1,
        sus: [4, 2, 5, 1, 3, 3, 4, 1, 3, 1],
        seq: [
          { tarea_id: String(task1), puntuacion: 6 },
          { tarea_id: String(task2), puntuacion: 4 },
        ],
      })
      assert.equal(q.status, 200)
      assert.equal(q.body.resumen.sus_promedio, 77.5)
      assert.equal(q.body.resumen.seq_promedio, 5)
      assert.equal(q.body.resumen.seq_n, 2)
      assert.equal(
        (
          await f.api(`/planes/101/cuestionarios/${session}`, 'PUT', {
            version: 1,
            sus: Array(10).fill(null),
            seq: [],
          })
        ).status,
        409
      )
      assert.equal(
        (
          await f.api(`/planes/202/cuestionarios/${session}`, 'PUT', {
            version: 2,
            sus: Array(10).fill(null),
            seq: [],
          })
        ).status,
        404
      )
    })
    await t.test(
      'exporta PDF, Markdown y CSV con detalle revisado y puntuaciones correctas',
      async () => {
        for (const format of ['pdf', 'markdown', 'csv']) {
          const r = await f.api(prefix() + '/exportar/' + format)
          assert.equal(r.status, 200)
          assert.ok(r.body.length > 200)
          if (format === 'pdf') assert.equal(r.body.subarray(0, 5).toString(), '%PDF-')
          else {
            const txt = r.body.toString()
            assert.ok(txt.includes('N02'))
            if (format === 'markdown') assert.ok(txt.includes('77.5'))
          }
        }
        assert.equal((await f.api(prefix() + '/exportar/html')).status, 400)
      }
    )
    await t.test('reserva vencida se recupera al guardar sin dejar un trabajo activo', async () => {
      const job = randomUUID()
      await f.pg.query(
        "INSERT INTO public.evaluacion_ejecuciones(id,estudio_id,plan_id,solicitud_id,operacion,huella,estado) VALUES($1,$2,101,$3,'analizar','prueba','en_curso')",
        [job, s, randomUUID()]
      )
      await f.pg.query(
        "UPDATE public.evaluacion_estudios SET trabajo_id=$1,trabajo_hasta=clock_timestamp()-interval '1 second' WHERE id=$2",
        [job, s]
      )
      const frow = detail.filas.find((x) => x.codigo === 'N04'),
        r = await f.api(
          prefix() + '/filas/' + frow.id,
          'PUT',
          row(detail.version, null, {
            estado: 'no_verificable',
            severidad: 0,
            observacion: '',
            mejora: '',
            criterio_aceptacion: '',
          })
        )
      assert.equal(r.status, 200)
      detail = r.body
      assert.equal(detail.trabajo_id, null)
      assert.equal(
        (await f.pg.query('SELECT estado FROM public.evaluacion_ejecuciones WHERE id=$1', [job]))
          .rows[0].estado,
        'fallido'
      )
    })
  } finally {
    await f.close()
  }
})
test('Evaluacion IA: multimodal, revision separada, ejecuciones acotadas y prototipo descargable', async (t) => {
  const f = await fixture(),
    envKeys = ['IA_MODE', 'GEMINI_API_KEY', 'IA_MODEL', 'IA_TIMEOUT_MS'],
    old = envKeys.map((k) => process.env[k])
  Object.assign(process.env, {
    IA_MODE: 'gemini',
    GEMINI_API_KEY: 'clave-de-prueba-local',
    IA_MODEL: 'gemini-test',
    IA_TIMEOUT_MS: '1000',
  })
  const ia = f.app.get(EvaluacionIA)
  let calls = 0,
    makeReply,
    input,
    lastParts,
    study,
    cap,
    detail
  ia.transporte = async (url, options) => {
    calls++
    assert.ok(!url.includes(process.env.GEMINI_API_KEY))
    assert.equal(options.headers['x-goog-api-key'], process.env.GEMINI_API_KEY)
    const body = JSON.parse(options.body)
    lastParts = body.contents[0].parts
    input = JSON.parse(lastParts[0].text)
    return envelope(await makeReply(input))
  }
  const req = (op, body) => f.api(`/planes/101/evaluaciones/${study}/${op}`, 'POST', body)
  const body = (codes) => ({
    version: detail.version,
    solicitud_id: randomUUID(),
    privacidad_confirmada: true,
    codigos: codes,
  })
  const result = (codigo, estado = 'no_verificable', severidad = 0) => ({
    codigo,
    estado,
    severidad,
    observacion: 'La captura muestra el formulario de reserva.',
    mejora:
      estado === 'no_cumple'
        ? 'Añadir una etiqueta clara.'
        : 'Comprobar el comportamiento durante la tarea.',
    captura_ids: [cap],
  })
  try {
    study = (
      await f.api('/planes/101/evaluaciones', 'POST', {
        nombre: 'Visual',
        interfaz: 'Reserva',
        contexto: 'Uso de formulario desde un teléfono.',
        referencia: '',
        metodos: ['nielsen', 'accesibilidad'],
        solicitud_id: randomUUID(),
      })
    ).body.id
    detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
    const form = new FormData()
    form.append('version', '1')
    form.append('titulo', 'Pantalla inicial')
    form.append('archivo', new Blob([PNG], { type: 'image/png' }), 'a.png')
    const upload = await fetch(
      (await f.app.getUrl()) + `/api/planes/101/evaluaciones/${study}/capturas`,
      { method: 'POST', headers: { Authorization: 'Bearer valid' }, body: form }
    )
    assert.equal(upload.status, 201)
    detail = await upload.json()
    cap = detail.capturas[0].id
    await t.test(
      'exige privacidad antes de transmitir y usa imagen inline con fuente conocida',
      async () => {
        assert.equal(
          (await req('analizar', { ...body(['N08']), privacidad_confirmada: false })).status,
          400
        )
        assert.equal(calls, 0)
        makeReply = () => ({ criterios: [result('N08', 'no_cumple', 2)] })
        const b = body(['N08']),
          r = await req('analizar', b)
        assert.equal(r.status, 200)
        assert.ok(lastParts.some((p) => p.inlineData?.data === PNG.toString('base64')))
        const again = await req('analizar', b)
        assert.equal(again.status, 200)
        assert.equal(calls, 1, 'Repetir la misma solicitud no reenvia al proveedor')
        assert.equal((await req('analizar', { ...b, codigos: ['N02'] })).status, 409)
        detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
        const frow = detail.filas.find((r) => r.codigo === 'N08')
        assert.equal(frow.estado, 'pendiente')
        assert.equal(frow.revisado_en, null)
        assert.equal(frow.propuesta_ia.estado, 'no_cumple')
        const md = await f.api(`/planes/101/evaluaciones/${study}/exportar/markdown`)
        assert.ok(!md.body.toString().includes('Añadir una etiqueta clara.'))
      }
    )
    await t.test(
      'rechaza prueba de teclado inventada y referencias a capturas ajenas',
      async () => {
        makeReply = () => ({ criterios: [result('A07', 'cumple')] })
        assert.equal((await req('analizar', body(['A07']))).status, 503)
        makeReply = () => ({
          criterios: [{ ...result('N02', 'no_cumple', 2), captura_ids: [randomUUID()] }],
        })
        assert.equal((await req('analizar', body(['N02']))).status, 503)
        detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
        assert.equal(detail.trabajo_id, null)
        makeReply = () => ({ criterios: [result('A07')] })
        assert.equal((await req('analizar', body(['A07']))).status, 200)
        detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
      }
    )
    await t.test('dos solicitudes concurrentes no duplican el envio', async () => {
      let release, started
      const ready = new Promise((r) => (started = r))
      const wait = new Promise((r) => (release = r))
      makeReply = async () => {
        started()
        await wait
        return { criterios: [result('N02', 'no_cumple', 2)] }
      }
      const before = calls,
        one = req('analizar', body(['N02']))
      await ready
      assert.equal((await req('analizar', body(['N02']))).status, 409)
      release()
      assert.equal((await one).status, 200)
      assert.equal(calls - before, 1)
      detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
    })
    await t.test(
      'genera solo con mejoras revisadas y descarga HTML aislado y especificacion',
      async () => {
        assert.equal((await req('prototipos', body(['N02']))).status, 400)
        const r = detail.filas.find((x) => x.codigo === 'N02')
        let saved = await f.api(
          `/planes/101/evaluaciones/${study}/filas/${r.id}`,
          'PUT',
          row(detail.version, cap)
        )
        assert.equal(saved.status, 200)
        detail = saved.body
        makeReply = () => proto(['N02'])
        const generated = await req('prototipos', body(['N02']))
        assert.equal(generated.status, 200)
        const x = generated.body.prototipo_id
        const p = await f.api(`/planes/101/evaluaciones/${study}/prototipos/${x}`)
        assert.equal(p.status, 200)
        assert.ok(p.body.html.includes('Confirmar reserva'))
        assert.ok(p.body.html.includes('Content-Security-Policy'))
        assert.equal(p.body.fuentes[0].codigo, 'N02')
        const html = await f.api(`/planes/101/evaluaciones/${study}/prototipos/${x}/html`)
        assert.equal(html.status, 200)
        assert.ok(html.headers.get('content-disposition').includes('attachment'))
        assert.ok(html.body.toString().startsWith('<!doctype html>'))
        assert.equal((await f.api(`/planes/202/evaluaciones/${study}/prototipos/${x}`)).status, 404)
        const json = await f.api(`/planes/101/evaluaciones/${study}/prototipos/${x}/json`)
        assert.equal(json.body.especificacion.pantallas.length, 1)
        const local = await req('prototipos/local', {
          version: detail.version + 1,
          solicitud_id: randomUUID(),
          codigos: ['N02'],
        })
        assert.equal(local.status, 200)
        assert.equal(local.body.modelo, 'local-ihc')
        const lp = await f.api(
          `/planes/101/evaluaciones/${study}/prototipos/${local.body.prototipo_id}`
        )
        assert.equal(lp.status, 200)
        assert.ok(lp.body.html.includes('Reservar sala'))
        assert.ok(!lp.body.html.includes('Flujo principal mejorado'))
        assert.ok(lp.body.html.includes('N02'))
      }
    )
    await t.test('repara una respuesta de prototipo invalida y guarda solo la version valida', async () => {
      detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
      const before = detail.prototipos.length
      const initialCalls = calls
      let replies = 0
      makeReply = () => {
        const value = proto(['N02'])
        if (replies++ === 0) value.pantallas[0].titulo = 'x'.repeat(101)
        return value
      }
      const generated = await req('prototipos', body(['N02']))
      assert.equal(generated.status, 200)
      assert.equal(calls - initialCalls, 2)
      assert.ok(lastParts.some((part) => part.text?.includes('errores_de_estructura')))
      assert.ok(!lastParts.some((part) => part.inlineData), 'La reparacion no repite las capturas')
      const after = (await f.api(`/planes/101/evaluaciones/${study}`)).body
      assert.equal(after.prototipos.length, before + 1)
    })
    await t.test('dos formatos invalidos conservan las propuestas y exponen solo la regla fallida', async () => {
      detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
      const before = detail.prototipos.length
      const initialCalls = calls
      makeReply = () => ({ ...proto(['N02']), acento: 'NO-ADMITIDO' })
      const failed = await req('prototipos', body(['N02']))
      assert.equal(failed.status, 503)
      assert.equal(failed.body.code, 'SERVICE_UNAVAILABLE')
      assert.deepEqual(failed.body.details, [{ campo: '/acento', regla: 'enum' }])
      assert.equal(calls - initialCalls, 2)
      assert.ok(!JSON.stringify(failed.body).includes('NO-ADMITIDO'))
      const after = (await f.api(`/planes/101/evaluaciones/${study}`)).body
      assert.equal(after.prototipos.length, before)
      assert.equal(after.trabajo_id, null)
      assert.equal((await f.api(`/planes/101/evaluaciones/${study}/prototipos/${after.prototipos[0].id}/html`)).status, 200)
    })
    await t.test(
      'fallo de proveedor conserva decisiones, registra estado y libera el trabajo',
      async () => {
        detail = (await f.api(`/planes/101/evaluaciones/${study}`)).body
        ia.transporte = async () => new Response('{}', { status: 429 })
        const r = await req('analizar', body(['N04']))
        assert.equal(r.status, 503)
        assert.ok(!JSON.stringify(r.body).includes(process.env.GEMINI_API_KEY))
        const d = (await f.api(`/planes/101/evaluaciones/${study}`)).body
        assert.equal(d.trabajo_id, null)
        assert.equal(d.filas.find((x) => x.codigo === 'N02').estado, 'no_cumple')
        assert.equal(d.ejecuciones[0].estado, 'fallido')
      }
    )
  } finally {
    await f.close()
    envKeys.forEach((k, i) =>
      old[i] === undefined ? delete process.env[k] : (process.env[k] = old[i])
    )
  }
})
