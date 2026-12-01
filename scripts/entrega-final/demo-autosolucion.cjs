require('../../backend/node_modules/reflect-metadata')
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { spawn } = require('node:child_process')
const { createWriteStream } = require('node:fs')
const { PGlite } = require('../../backend/node_modules/@electric-sql/pglite')
const { createApplication } = require('../../backend/dist/application')
const { DatabaseService } = require('../../backend/dist/database.service')
const { AuthGuard } = require('../../backend/dist/auth.guard')
const { ProveedorIA } = require('../../backend/dist/analisis-ia/proveedor')
const { EvaluacionIA } = require('../../backend/dist/evaluacion/ia')
const { BacklogIAService } = require('../../backend/dist/scrum/backlog-ia.service')
const { validarPrototipo, renderPrototipo } = require('../../backend/dist/evaluacion/prototipo')
const { markdown, pdf } = require('../../backend/dist/reports/render')
const { fs, path, root, technical, simulated, warning, json, write, escape, table, html } = require('./common.cjs')
const { tareas, perfiles, escenarios, sus } = require('./datos-sinteticos.cjs')
const { problemas, matrizReal, matrizSimulada } = require('./matrices.cjs')

async function main() {
 if (process.argv.slice(2).some(a => a !== '--serve')) throw Error('Uso: node scripts/entrega-final/demo-autosolucion.cjs [--serve]')
 process.chdir(root)
 const { serializePlanObjective, serializeTaskDescription } = await import('../../frontend/src/services/planHelpers.js')
 const inspection = JSON.parse(await fs.readFile(path.join(technical, 'inspeccion-autosolucion.json'), 'utf8'))
 assert.equal(inspection.http, 200)
 assert.equal(inspection.acciones.filter(a => a.resultado === 'completado').length, 3, 'Revisar los tres recorridos reales antes de preparar el escenario')
 const configuredAI = process.env.IA_MODE === 'gemini' && Boolean(process.env.GEMINI_API_KEY)
 const configuredModel = process.env.IA_MODEL
 // Se descarta cualquier URI heredada: nunca conectar esta demostración a la BD del equipo.
 Object.assign(process.env, { DATABASE_URL: 'postgres://demo:demo@127.0.0.1:1/aislado', DATABASE_SSL: 'false', SUPABASE_URL: 'http://127.0.0.1:4399', SUPABASE_PUBLISHABLE_KEY: 'clave-publica-de-demostracion', AUTH_ALLOWED_EMAILS: 'demostracion@example.invalid', FRONTEND_ORIGIN: 'http://127.0.0.1:4175' })
 if (!configuredAI) process.env.IA_MODE = 'demo'
 const directory = path.join('verification-results/evaluacion-final', 'bd-demo-' + Date.now())
 await fs.mkdir(directory, { recursive: true })
 const pg = new PGlite(directory), app = await createApplication(false)
 let vite
 const token = [Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url'), Buffer.from(JSON.stringify({ sub: '00000000-0000-4000-8000-000000000001', exp: Math.floor(Date.now()/1000)+86400 })).toString('base64url'), 'demostracion-local-sin-firma-real'].join('.')
 const user = { id: '00000000-0000-4000-8000-000000000001', email: 'demostracion@example.invalid', email_confirmed_at: new Date().toISOString(), aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: { aviso: warning }, created_at: new Date().toISOString() }
 const session = { access_token: token, refresh_token: 'demostracion-local', expires_at: Math.floor(Date.now()/1000)+86400, expires_in: 86400, token_type: 'bearer', user }
 const checks = [], context = { aviso: warning, base_git: '339bf5da3c3ef32f73e656ade215b116c26d2e11', base_datos: 'PGlite local aislado; nunca Supabase', planes: [], gemini_real_configurado: configuredAI, gemini_modelo_configurado: configuredAI ? configuredModel : null }
 const step = (name, detail) => { checks.push({ nombre: name, resultado: 'aprobado', detalle: detail, fecha: new Date().toISOString() }); console.log('DEMO | ' + name) }
 try {
  await pg.exec(await fs.readFile('database/01_esquema.sql', 'utf8'))
  for (const file of (await fs.readdir('backend/migrations')).sort()) await pg.exec(await fs.readFile(path.join('backend/migrations',file),'utf8'))
  const convert = r => ({ rows: r.rows.map(row => Object.fromEntries(Object.entries(row).map(([k,v]) => [k,typeof v === 'bigint' ? String(v) : v]))), rowCount: r.affectedRows })
  const db = app.get(DatabaseService)
  db.query = async (sql, args=[]) => convert(await pg.query(sql,args))
  db.transaction = op => pg.transaction(tx => op({ query: async (sql,args=[]) => convert(await tx.query(sql,args)) }))
  app.get(AuthGuard).client = { auth: { getUser: async candidate => candidate === token ? { data: { user } } : { data: {}, error: Error('Token de demostracion invalido') } } }
  const express = app.getHttpAdapter().getInstance()
  const demoCors = (req,res,next) => {
   res.setHeader('Access-Control-Allow-Origin','http://127.0.0.1:4175')
   res.setHeader('Access-Control-Allow-Headers','authorization,apikey,content-type,x-client-info,x-supabase-api-version')
   res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS')
   res.setHeader('Cache-Control','no-store')
   if(req.method==='OPTIONS')return res.status(204).end()
   next()
  }
  express.get('/demo/contexto',demoCors,(_req,res) => res.json({ ...context, session }))
  express.use('/auth/v1',demoCors,(req,res) => res.json(req.path.includes('user') ? user : session))
  await app.init()
  await app.listen(4399,'127.0.0.1')
  const request = async (method, route, body, expected=200) => {
   const multipart = body instanceof FormData
   const r = await fetch('http://127.0.0.1:4399/api'+route,{method,headers:{Authorization:'Bearer '+token,...(!multipart?{'Content-Type':'application/json'}:{})},...(body===undefined?{}:{body:multipart?body:JSON.stringify(body)})})
   const bytes=Buffer.from(await r.arrayBuffer()); let data
   try { data=JSON.parse(bytes.toString('utf8')) } catch { data=bytes }
   assert.equal(r.status,expected,`${method} ${route}: ${JSON.stringify(data).slice(0,450)}`)
   return data
  }
  assert.equal((await fetch('http://127.0.0.1:4399/api/planes')).status,401)
  step('API privada y migraciones en base aislada', 'Sin token: 401; esquema y todas las migraciones ejecutadas exclusivamente en PGlite local.')
  const makePlan = async (name, synthetic) => {
   const objective=serializePlanObjective({objetivo:synthetic?warning:'INSPECCIÓN TÉCNICA REAL del login público de AutoSolución. Automatización, sin participantes, cuestionarios ni métricas humanas.',interfazEvaluada:'AutoSolución / login público',perfil:synthetic?'Tres perfiles ficticios': 'Ningún participante humano',modalidad:synthetic?'Escenario académico sintético':'Inspección técnica automatizada',numeroParticipantes:synthetic?3:0})
   const p=await request('POST','/planes',{nombre:name,objetivo:objective,cupo:synthetic?3:null,tareas:tareas.map((t,i)=>({codigo:t.codigo,titulo:t.titulo,descripcion:serializeTaskDescription({consignaNeutral:(synthetic?warning+'\n':'')+t.consigna,resultadoEsperado:t.criterio,metrica:synthetic?'Resultados, tiempos humanos hipotéticos, errores, SEQ y SUS sintéticos':'Resultado técnico y duración de automatización; no métricas humanas'}),criterio_exito:t.criterio,orden:i+1}))},201)
   await request('PATCH',`/planes/${p.id}`,{estado:'activo'})
   return p
  }
  const real = await makePlan('INSPECCIÓN TÉCNICA REAL — AutoSolución / login público',false)
  context.plan_tecnico=String(real.id)
  const realRows=matrizReal(inspection)
  await json(path.join(technical,'matrices-inspeccion.json'),{tipo:'Inspección técnica real; no participantes',fecha:inspection.fecha,alcance:inspection.url,problemas,criterios:realRows})
  await json(path.join(simulated,'perfiles-ficticios.json'),{aviso:warning,perfiles})
  await json(path.join(simulated,'datos-sinteticos.json'),{aviso:warning,tareas:tareas.map(t=>({...t,aviso:warning})),escenarios})
  const evaluated=[]
  const evaluate = async (plan, rows, synthetic, fase) => {
   const p=String(plan.id), base=`/planes/${p}`
   let study=await request('POST',base+'/evaluaciones',{solicitud_id:randomUUID(),nombre:synthetic?`ESCENARIO SIMULADO — Matriz ${fase}`:'Inspección real del login público',interfaz:'AutoSolución Mecánica / login público',contexto:synthetic?warning:'Inspección experta y navegación automatizada pública. Sin acceso a registros privados ni participantes.',referencia:inspection.url,metodos:['nielsen','shneiderman','norman','gestalt','accesibilidad','cognicion','metaforas','fitts','iso9241']},201)
   const evalBase=base+`/evaluaciones/${study.id}`
   for(const [index,file] of ['AS-01-login-escritorio.png','AS-04-validacion-vacia.png','AS-06-login-movil.png'].entries()) {
    const form=new FormData();form.set('version',String(study.version));form.set('titulo',(synthetic?'ESCENARIO SIMULADO / captura pública real: ':'Captura pública real: ')+file)
    form.set('archivo',new Blob([await fs.readFile(path.join(technical,'capturas',file))],{type:'image/png'}),file)
    study=await request('POST',evalBase+'/capturas',form,201)
   }
   if(!synthetic) study=await request('POST',evalBase+'/criterios',{version:study.version,titulo:'DCU: participación de usuarios',pregunta:'¿Se validó con el público previsto y su contexto?',evidencia:'Investigación con participantes reales.',fuente:'ISO 9241-210; proceso centrado en las personas',comprobacion:'medicion'},201)
   study=await request('GET',evalBase)
   for(const row of rows) {
    const field=study.filas.find(f=>f.codigo===row.codigo || row.codigo==='DCU-01' && f.definicion.metodo==='personalizado')
    if(!field) throw Error('Criterio no encontrado: '+row.codigo)
    const task=plan.tareas.find(t=>t.codigo===row.tarea_codigo)
    study=await request('PUT',evalBase+`/filas/${field.id}`,{version:study.version,estado:row.estado,tarea_id:task?String(task.id):null,evidencia:row.evidencia_observada,observacion:row.observacion,mejora:row.mejora,criterio_aceptacion:row.criterio_aceptacion,severidad:row.severidad,captura_ids:study.capturas.map(c=>c.id),resultado_ids:[]})
   }
   const reload=await request('GET',evalBase);assert.equal(reload.filas.length,rows.length);assert.equal(reload.capturas.length,3)
   const target=synthetic?path.join(simulated,fase):technical
   for(const format of ['markdown','pdf','csv']) {
    const bytes=await request('GET',evalBase+'/exportar/'+format)
    const ext={markdown:'md',pdf:'pdf',csv:'csv'}[format]
    await write(path.join(target,'matriz-dashboard.'+ext),bytes)
    if(format==='pdf')assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
    else if(synthetic)assert.ok(bytes.toString('utf8').includes(warning))
   }
   return {p,study:reload,evalBase}
  }
  const realEval=await evaluate(real,realRows,false,'tecnico')
  context.evaluacion_tecnica=realEval.study.id
  step('Matrices reales y capturas guardadas', `${realRows.length} filas revisadas; tres capturas reales; recarga y exportación PDF/Markdown/CSV.`)
  for(const scenario of escenarios) {
   const plan=await makePlan(`ESCENARIO SIMULADO — AutoSolución / ${scenario.fase}`,true), p=String(plan.id)
   const sessions=[]
   for(const s of scenario.sesiones) {
    const session=await request('POST','/sesiones',{plan_id:p,codigo_participante:s.participante},201), sid=String(session.id)
    await request('PATCH',`/sesiones/${sid}`,{accion:'iniciar',consentimiento_confirmado:true})
    for(const [i,r] of s.resultados.entries())await request('PUT',`/sesiones/${sid}/resultados/${plan.tareas[i].id}`,{resultado:r.resultado,tiempo_segundos:r.tiempo_humano_hipotetico_segundos,errores:r.errores_simulados,observacion:r.observacion})
    await request('PATCH',`/sesiones/${sid}`,{accion:'cerrar'})
    await request('PUT',`/planes/${p}/cuestionarios/${sid}`,{version:0,sus:s.sus_respuestas,seq:s.resultados.map((r,i)=>({tarea_id:String(plan.tareas[i].id),puntuacion:r.seq_sintetico}))})
    assert.equal(s.sus_puntuacion,sus(s.sus_respuestas));sessions.push(sid)
   }
   const metrics=await request('GET',`/planes/${p}/indicadores`), questionnaires=await request('GET',`/planes/${p}/cuestionarios`)
   assert.equal(metrics.general.evaluados,9);assert.equal(questionnaires.resumen.sus_n,3);assert.equal(questionnaires.resumen.seq_n,9)
   await json(path.join(simulated,scenario.fase,'indicadores.json'),{aviso:warning,...metrics})
   await json(path.join(simulated,scenario.fase,'cuestionarios.json'),{aviso:warning,...questionnaires})
   const e=await evaluate(plan,matrizSimulada(scenario.fase),true,scenario.fase)
   evaluated.push({plan,p,sessions,metrics,questionnaires,...e})
   context.planes.push({fase:scenario.fase,plan_id:p,evaluacion_id:e.study.id,sesiones:sessions,aviso:warning})
  }
  step('Dos escenarios sintéticos completos', 'Seis sesiones ficticias; 18 resultados; 18 SEQ y 60 respuestas SUS; datos y matrices conservados en la base aislada.')
  const [a,b]=evaluated, comparison={a:{plan_id:a.p},b:{plan_id:b.p},equivalencias:a.plan.tareas.map((t,i)=>({tarea_a:String(t.id),tarea_b:String(b.plan.tareas[i].id)}))}
  const compared=await request('POST','/comparaciones',comparison)
  assert.equal(compared.estado,'comparable');assert.equal(compared.agregado.variacion.sin_ayuda.porcentaje_pp,33.33)
  await json(path.join(simulated,'comparacion-dashboard.json'),{aviso:warning,...compared})
  const preview=await request('POST','/informes/previsualizar',{plan_id:a.p,secciones:['resultados','hallazgos','historias','comparacion'],comparacion:comparison})
  for(const format of ['markdown','pdf'])await write(path.join(simulated,'informe-dashboard.'+(format==='pdf'?'pdf':'md')),await request('GET',`/informes/${preview.reporte_id}/${format}`))
  context.comparacion=comparison
  // Revisión experta real -> historia -> sprint; separada de los resultados ficticios.
  const realStories=[]
  const linkedProblems = new Set()
  for(const row of realRows.filter(r=>r.estado==='no_cumple')) {
   if(linkedProblems.has(row.problema_id))continue
   linkedProblems.add(row.problema_id)
   const current=await request('GET',realEval.evalBase), field=current.filas.find(f=>f.codigo===row.codigo)
   const titles={'AF-01':'Hacer visible el foco de la acción principal','AF-02':'Añadir ayuda contextual de acceso','AF-03':'Explicar y declarar los campos obligatorios'}
   const h=await request('POST',realEval.evalBase+`/filas/${field.id}/historia`,{version:current.version,titulo:`${row.problema_id}: ${titles[row.problema_id]}`,prioridad:row.severidad>=3?1:2,puntos:row.severidad>=3?3:2},201)
   realStories.push(h.historia_id)
  }
  const manualDoc={titulo:'Product Backlog — inspección técnica real',plan_id:realEval.p,generado_en:new Date().toISOString(),avisos:[],bloques:[{tipo:'texto',texto:'Derivado de inspección experta del login público. No representa participantes ni generación de Gemini.'},...(await request('GET',`/planes/${realEval.p}/historias`)).historias.flatMap(h=>[{tipo:'titulo',texto:`Historia #${h.id}: ${h.titulo}`},{tipo:'texto',texto:`${h.descripcion}\nAceptación: ${h.criterio_aceptacion}\nPrioridad: ${h.prioridad}; puntos: ${h.puntos}.`}])]}
  await write(path.join(technical,'product-backlog.md'),markdown(manualDoc));await write(path.join(technical,'product-backlog.pdf'),await pdf(manualDoc))
  const member=await request('POST',`/planes/${realEval.p}/responsables-producto`,{solicitud_id:randomUUID(),alias:'Equipo de revisión técnica'},201)
  let sprint=await request('POST',`/planes/${realEval.p}/sprints-producto`,{solicitud_id:randomUUID(),nombre:'Propuesta técnica del login',objetivo:'Revisar foco, ayuda y obligatoriedad. Sin validación humana ni generación Gemini acreditada.',fecha_inicio:'2026-11-30',fecha_fin:'2026-12-01',capacidad:20,historias:realStories.map(id=>({historia_id:id,responsable_id:member.id}))},201)
  const sprintBase=`/planes/${realEval.p}/sprints-producto/${sprint.id}`
  const drafted={tipo:'Borrador técnico redactado por el auditor; NO generado por Gemini',version_fuente:sprint.version,historias:sprint.historias.map(h=>({historia_id:h.id,titulo:h.titulo,descripcion:'Como persona que utiliza el login, quiero instrucciones y foco claros para acceder con autonomía.',prioridad:h.prioridad,criterio_aceptacion:h.criterio_aceptacion,tareas:['Implementar y revisar: '+h.titulo.slice(0,170),'Verificar criterio por teclado y a 360 px; conservar evidencia']}))}
  await json(path.join(technical,'borrador-sprint-backlog-manual.json'),drafted)
  for(const h of drafted.historias)for(const title of h.tareas)sprint=await request('POST',sprintBase+'/tareas',{version:sprint.version,solicitud_id:randomUUID(),historia_id:h.historia_id,titulo:title,responsable_id:member.id},201)
  for(const format of ['markdown','pdf'])await write(path.join(technical,'sprint-backlog.'+(format==='pdf'?'pdf':'md')),await request('GET',sprintBase+`/exportar/${format}?version=${sprint.version}`))
  context.sprint_tecnico=sprint.id
  step('Product Backlog y Sprint Backlog técnicos', `${realStories.length} historias desde problemas revisados; ${sprint.tareas.length} tareas técnicas manuales; ambas exportaciones abiertas por el verificador.`)
  const syntheticStories=[]
  for(const code of ['A09','N10','A11']) {
   const current=await request('GET',a.evalBase),field=current.filas.find(f=>f.codigo===code)
   const h=await request('POST',a.evalBase+`/filas/${field.id}/historia`,{version:current.version,titulo:`ESCENARIO SIMULADO — Mejorar ${code} en el ejemplo académico`,prioridad:code==='A09'?1:2,puntos:2},201)
   syntheticStories.push(h.historia_id)
  }
  const sm=await request('POST',`/planes/${a.p}/responsables-producto`,{solicitud_id:randomUUID(),alias:'SIM-Equipo ficticio'},201)
  let ss=await request('POST',`/planes/${a.p}/sprints-producto`,{solicitud_id:randomUUID(),nombre:'ESCENARIO SIMULADO — Sprint académico',objetivo:warning,fecha_inicio:'2026-11-30',fecha_fin:'2026-12-01',capacidad:8,historias:syntheticStories.map(id=>({historia_id:id,responsable_id:sm.id}))},201)
  const sb=`/planes/${a.p}/sprints-producto/${ss.id}`
  const sd={aviso:warning,procedencia:'Borrador académico manual; no Gemini',historias:ss.historias.map(h=>({aviso:warning,historia_id:h.id,titulo:h.titulo,descripcion:warning+' Como perfil ficticio quiero reconocer los controles para completar el escenario.',prioridad:h.prioridad,criterio_aceptacion:warning+' '+h.criterio_aceptacion,tareas:['SIMULADO: ajustar instrucciones y foco para '+h.id,'SIMULADO: verificar por teclado la historia '+h.id]}))}
  await json(path.join(simulated,'borrador-sprint-backlog-manual.json'),sd)
  for(const h of sd.historias)for(const title of h.tareas)ss=await request('POST',sb+'/tareas',{version:ss.version,solicitud_id:randomUUID(),historia_id:h.historia_id,titulo:title,responsable_id:sm.id},201)
  ss=await request('POST',sb+'/activar',{version:ss.version})
  for(const task of ss.tareas.filter(t=>t.historia_id===syntheticStories[0]))for(const estado of ['en_progreso','en_revision','terminada'])ss=await request('POST',sb+`/tareas/${task.id}/estado`,{version:ss.version,estado})
  ss=await request('PUT',sb+'/cierre',{version:ss.version,entregas:warning+' Una historia marcada terminada únicamente para probar el tablero.',pendientes:warning+' Las otras dos historias siguen pendientes en el ejemplo.',observaciones:warning+' No se implementaron mejoras en AutoSolución.',aspectos_positivos:warning+' Los estados se recuperan desde la base aislada.',dificultades:warning+' No hay participantes ni proveedor Gemini real.',acuerdos:[{id:randomUUID(),accion:warning+' Obtener evidencia humana antes de afirmar mejoras.',responsable_id:sm.id,fecha_compromiso:'2026-12-01',completado:false}]})
  const syntheticBacklog=await request('GET',`/planes/${a.p}/historias`)
  await json(path.join(simulated,'product-backlog.json'),{aviso:warning,...syntheticBacklog})
  const syntheticDoc={titulo:'Product Backlog — ESCENARIO SIMULADO',plan_id:a.p,generado_en:new Date().toISOString(),avisos:[warning],bloques:[{tipo:'texto',texto:warning},...syntheticBacklog.historias.flatMap(h=>[{tipo:'titulo',texto:h.titulo},{tipo:'texto',texto:warning+'\n'+h.descripcion+'\nAceptación: '+h.criterio_aceptacion+'\nPrioridad: '+h.prioridad+'; puntos: '+h.puntos}])]}
  for(const [file,bytes] of [['product-backlog.md',markdown(syntheticDoc)],['product-backlog.pdf',await pdf(syntheticDoc)]])await write(path.join(simulated,file),bytes)
  for(const format of ['markdown','pdf'])await write(path.join(simulated,'sprint-backlog.'+(format==='pdf'?'pdf':'md')),await request('GET',sb+`/exportar/${format}?version=${ss.version}`))
  context.sprint_simulado=ss.id
  step('SCRUM sintético: tareas, estados y review', 'Tres historias y seis tareas ficticias; una historia terminada solo como estado de prueba. Review y acuerdo guardados; cierre disponible en la interfaz.')
  // Modo demo explícito del proyecto: no se falsifica una respuesta de Gemini.
  const sources=await request('GET',`/planes/${a.p}/observaciones-ia`)
  const analysis=await request('POST',`/planes/${a.p}/analisis-ia`,{solicitud_id:randomUUID(),resultado_ids:sources.slice(0,3).map(s=>s.resultado_id)},201)
  await request('PUT',`/planes/${a.p}/analisis-ia/${analysis.id}/revision`,{observaciones:analysis.grupos.flatMap(g=>g.solicitud.observaciones.map(o=>({resultado_id:o.id.slice(10),texto:o.texto,titulo_tarea:o.tarea.titulo,criterio_exito:o.tarea.criterio_exito})))})
  const ia=await request('POST',`/planes/${a.p}/analisis-ia/${analysis.id}/ejecutar`,{})
  await json(path.join(simulated,'analisis-ia-modo-demo.json'),{aviso:warning,...ia})
  if(!configuredAI) {
   assert.equal(ia.grupos[0].meta.modo,'demo')
   assert.equal(ia.grupos[0].respuesta.hallazgos.length,0)
   const source=await request('GET',realEval.evalBase)
   await request('POST',realEval.evalBase+'/prototipos',{version:source.version,solicitud_id:randomUUID(),privacidad_confirmada:true,codigos:['A09']},503)
   const board=await request('GET',sprintBase)
   await request('POST',sprintBase+'/borrador-ia',{version:board.version,solicitud_id:randomUUID(),historia_ids:[realStories[0]],privacidad_confirmada:true},503)
   await json(path.join(technical,'estado-gemini.json'),{fecha:new Date().toISOString(),gemini_real:'No ejecutado: configuración privada ausente',modo_observaciones:'demo explícito del proyecto; cero hallazgos; cero solicitudes al proveedor',prototipo_ia:'503 esperado; no hay modo demo visual',borrador_sprint_ia:'503 esperado; no se inyectó una respuesta falsa',alternativa:'Prototipo y borrador técnicos manuales, identificados como tales, mediante el renderizador existente.'})
  }
  step('IA y recuperación controladas', configuredAI?'Se utilizó la configuración real existente. Revisar el diario y el contenido.':'Demo S3 explícita comprobada; Gemini visual y borrador devuelven 503 y conservan los datos.')
  for(const [entry,target] of [[realEval,technical],[a,path.join(simulated,'inicial')],[b,path.join(simulated,'posterior')]])for(const format of ['markdown','pdf','csv'])await write(path.join(target,'matriz-dashboard.'+({markdown:'md',pdf:'pdf',csv:'csv'}[format])),await request('GET',entry.evalBase+'/exportar/'+format))
  await json(path.join(technical,'recorrido-dashboard.json'),{fecha:new Date().toISOString(),alcance:'HTTP/SQL reales de NestJS sobre PGlite; identidad local controlada; no servicios compartidos',base_git:context.base_git,checks,contexto:context})
  await json(path.join(root,'verification-results/evaluacion-final/contexto-demo.json'),context)
  if(process.argv.includes('--serve')) {
   const log=createWriteStream(path.join(root,'verification-results/evaluacion-final/vite-demo.log'))
   vite=spawn(process.execPath,[path.join(root,'frontend/node_modules/vite/bin/vite.js'),'--config',path.join(__dirname,'vite-demo.config.mjs')],{cwd:root,windowsHide:true,env:{...process.env,VITE_API_BASE_URL:'http://127.0.0.1:4399',VITE_SUPABASE_URL:'http://127.0.0.1:4399',VITE_SUPABASE_PUBLISHABLE_KEY:'clave-publica-de-demostracion'},stdio:['ignore','pipe','pipe']})
   vite.stdout.pipe(log);vite.stderr.pipe(log)
   console.log('LISTO | Dashboard local: http://127.0.0.1:4175 | API: http://127.0.0.1:4399 | '+warning)
   await new Promise(resolve=>{process.once('SIGINT',resolve);process.once('SIGTERM',resolve)})
  }
 } finally { if(vite)vite.kill();await app.close();await pg.close() }
}
main().catch(error=>{console.error(error);process.exitCode=1})
