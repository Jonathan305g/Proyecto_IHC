const { test } = require('node:test')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { fixture } = require('./helpers/sprint4.cjs')
const { BacklogIAService } = require('../dist/scrum/backlog-ia.service')
const { ServiceUnavailableException } = require('@nestjs/common')

test('Entrega final: Sprint Backlog privado, borradores IA y descargas reales', async t => {
 const f = await fixture(), { send, api, pg } = f
 let sprint, calls = 0, ai = f.app.get(BacklogIAService).ia
 const originalGenerate = ai.generar.bind(ai)
 const proposal = () => ({ historias: [{ historia_id: '1', titulo: 'Confirmar el guardado', descripcion: 'Como evaluador quiero ver la confirmación para saber que se guardó.', prioridad: 1, criterio_aceptacion: 'Al guardar aparece una confirmación accesible.', tareas: ['Implementar confirmación accesible', 'Comprobar recuperación tras recargar'] }] })
 const req = extra => ({ version: sprint.version, solicitud_id: randomUUID(), historia_ids: ['1'], privacidad_confirmada: true, ...extra })
 const path = () => `sprints-producto/${sprint.id}`
 try {
  await pg.query("UPDATE public.historias SET descripcion='Confirmar guardado para persona@example.com' WHERE id=1")
  const member = (await send('responsables-producto', 'POST', { solicitud_id: randomUUID(), alias: 'Equipo UX' })).body
  sprint = (await send('sprints-producto', 'POST', { solicitud_id: randomUUID(), nombre: 'Sprint final', objetivo: 'Mejorar confirmación', fecha_inicio: '2026-11-30', fecha_fin: '2026-12-01', capacidad: 3, historias: [{ historia_id: '1', responsable_id: member.id }] })).body
  ai.generar = async () => { calls++; return { data: proposal(), modelo: 'gemini-controlado' } }
  await t.test('autenticación y aislamiento también protegen las rutas nuevas', async () => {
   for (const [suffix, method, body] of [['/exportar/markdown?version=1', 'GET'], ['/borrador-ia', 'POST', req()]]) {
    assert.equal((await send(path() + suffix, method, body, null)).status, 401)
    f.setEmail('ajeno@example.com'); assert.equal((await send(path() + suffix, method, body)).status, 403); f.setEmail('equipo@example.com')
    assert.equal((await api(`/planes/202/sprints-producto/${sprint.id}${suffix}`, method, body)).status, 404)
   }
   assert.equal(calls, 0)
  })
  await t.test('no se envía nada sin privacidad, con versión obsoleta, campos extra u origen ajeno', async () => {
   for (const b of [req({ privacidad_confirmada: false }), req({ historia_ids: [] }), req({ historia_ids: ['1', '1'] }), req({ historia_ids: ['4'] }), req({ historia_ids: ['2'] }), req({ version: '1' }), req({ extra: true })]) assert.equal((await send(path() + '/borrador-ia', 'POST', b)).status, 400)
   assert.equal((await send(path() + '/borrador-ia', 'POST', req({ version: 999 }))).status, 409)
   assert.equal(calls, 0)
  })
  let successful
  await t.test('generación durable, revisión separada y solicitud repetida sin otro envío', async () => {
   successful = req()
   const before = await send(path()), r = await send(path() + '/borrador-ia', 'POST', successful)
   assert.equal(r.status, 200, JSON.stringify(r.body)); assert.deepEqual(r.body.borrador, proposal())
   assert.deepEqual((await send(path() + '/borrador-ia', 'POST', successful)).body, r.body)
   assert.equal(calls, 1)
   const after = await send(path())
   assert.equal(after.body.eventos.find(e => e.accion === 'borrador_ia').detalle.estado, 'completado')
   assert.deepEqual(after.body.historias, before.body.historias); assert.deepEqual(after.body.tareas, [])
   assert.equal((await send(path() + '/borrador-ia', 'POST', { ...successful, historia_ids: ['2'] })).status, 409)
  })
  await t.test('salida inválida, origen equivocado, PII y cuota no crean tareas ni aprueban historias', async () => {
   for (const invalid of [{}, { historias: [] }, { historias: [{ ...proposal().historias[0], historia_id: '4' }] }, { historias: [{ ...proposal().historias[0], titulo: 'Escribir a persona@example.com' }] }]) {
    ai.generar = async () => ({ data: invalid, modelo: 'controlado' })
    assert.equal((await send(path() + '/borrador-ia', 'POST', req())).status, 503)
   }
   ai.generar = async () => { throw new ServiceUnavailableException('Cuota agotada') }
   const r = await send(path() + '/borrador-ia', 'POST', req()); assert.equal(r.status, 503)
   assert.equal((await send(path())).body.tareas.length, 0)
   assert.equal((await send(path())).body.eventos[0].detalle.estado, 'fallido')
  })
  await t.test('transporte Gemini real del adaptador: JSON estructurado y fuentes sin identificadores directos', async () => {
   const keys = ['IA_MODE', 'GEMINI_API_KEY', 'IA_MODEL'], saved = keys.map(k => process.env[k])
   Object.assign(process.env, { IA_MODE: 'gemini', GEMINI_API_KEY: 'test-private-key', IA_MODEL: 'gemini-controlado' })
   ai.generar = originalGenerate
   ai.transporte = async (url, options) => {
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-controlado:generateContent')
    assert.equal(options.headers['x-goog-api-key'], 'test-private-key')
    const body = JSON.parse(options.body)
    assert.equal(body.generationConfig.responseMimeType, 'application/json')
    assert.ok(!options.body.includes('persona@example.com')); assert.ok(options.body.includes('CORREO_OMITIDO'))
    assert.ok(!options.body.includes('test-private-key')); assert.ok(body.systemInstruction.parts[0].text.includes('revisión humana'))
    return new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(proposal()) }] } }] }))
   }
   try {
    const r = await send(path() + '/borrador-ia', 'POST', req())
    assert.equal(r.status, 200, JSON.stringify(r.body)); assert.equal(r.body.modelo, 'gemini-controlado')
   } finally { keys.forEach((k, i) => saved[i] === undefined ? delete process.env[k] : process.env[k] = saved[i]) }
  })
  await t.test('una generación en curso no duplica llamadas y rechaza una respuesta tras cambios', async () => {
   let finish, started
   const ready = new Promise(resolve => { started = resolve })
   ai.generar = async () => { started(); return new Promise(resolve => { finish = resolve }) }
   const b = req(), running = send(path() + '/borrador-ia', 'POST', b)
   await ready
   assert.equal((await send(path() + '/borrador-ia', 'POST', b)).status, 409)
   assert.equal((await send(path() + '/borrador-ia', 'POST', req())).status, 409)
   // Una mutación real invalida la versión de la fuente mientras responde Gemini.
   sprint = (await send(path() + '/tareas', 'POST', { version: sprint.version, solicitud_id: randomUUID(), historia_id: '1', titulo: 'Tarea revisada y guardada', responsable_id: member.id })).body
   finish({ data: proposal(), modelo: 'controlado' })
   assert.equal((await running).status, 409)
   assert.equal((await send(path())).body.eventos.find(e => e.accion === 'borrador_ia').detalle.estado, 'fallido')
   assert.equal((await send(path())).body.tareas.length, 1)
  })
  await t.test('Markdown exporta el Sprint Backlog guardado, incluye manuales y excluye sugerencias', async () => {
   await pg.query("UPDATE public.historias SET prioridad=1 WHERE id=1")
   const r = await send(path() + `/exportar/markdown?version=${sprint.version}`), md = r.body.toString('utf8')
   assert.equal(r.status, 200); assert.match(md, /^# Sprint Backlog/)
   for (const text of ['Historia \\#1', 'Se muestra al guardar', 'Prioridad vigente: 1', 'Tarea revisada y guardada', 'Equipo UX']) assert.ok(md.includes(text), text)
   assert.ok(!md.includes('persona@example.com')); assert.ok(md.includes('CORREO\\_OMITIDO'))
   assert.ok(!md.includes('Implementar confirmación accesible')); assert.ok(!md.includes('Otro plan'))
   assert.equal(r.headers.get('cache-control'), 'no-store')
   assert.match(r.headers.get('content-disposition'), /sprint-backlog-\d+-v\d+\.md/)
  })
  await t.test('PDF real, formatos y versión; descargar no escribe en la base', async () => {
   const count = (await pg.query('SELECT count(*)::int n FROM public.producto_sprint_eventos')).rows[0].n
   const r = await send(path() + `/exportar/pdf?version=${sprint.version}`)
   assert.equal(r.status, 200); assert.equal(r.body.subarray(0, 5).toString(), '%PDF-'); assert.equal(r.headers.get('content-type'), 'application/pdf')
   assert.equal((await send(path() + '/exportar/pdf')).status, 400)
   assert.equal((await send(path() + '/exportar/html?version=1')).status, 400)
   assert.equal((await send(path() + '/exportar/markdown?version=999')).status, 409)
   assert.equal((await pg.query('SELECT count(*)::int n FROM public.producto_sprint_eventos')).rows[0].n, count)
  })
  await t.test('el borrador se recupera aunque existan más de 300 eventos posteriores', async () => {
   await pg.query("INSERT INTO public.producto_sprint_eventos(sprint_id,accion,detalle) SELECT $1,'evento_tecnico','{}'::jsonb FROM generate_series(1,301)", [sprint.id])
   const loaded = (await send(path())).body
   assert.equal(loaded.eventos.length, 300)
   assert.equal(loaded.borrador_ia.estado, 'completado')
   assert.deepEqual(loaded.borrador_ia.borrador, proposal())
  })
 } finally { await f.close() }
})
