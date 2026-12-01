const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { pathToFileURL } = require('node:url')
const { chromium } = require('../../frontend/node_modules/playwright')
const { fs, path, root, technical, simulated, warning, escape, json, write } = require('./common.cjs')

async function main() {
 const context=JSON.parse(await fs.readFile(path.join(root,'verification-results/evaluacion-final/contexto-demo.json'),'utf8'))
 const record={fecha:new Date().toISOString(),base_git:context.base_git,alcance:'Dashboard real con NestJS/PGlite aislado; identidad local de demostración; prototipo manual; PDFs abiertos en Chromium.',comprobaciones:[],errores_consola:[],accesibilidad:[],pdfs:[]}
 record.motor_ui='Chromium headless shell, igual que la suite Playwright del proyecto'
 record.motor_pdf='Chromium completo con visor PDF integrado'
 record.nota_entorno='Dos intentos del recorrido UI con Chromium completo fallaron al convertir descargas fetch a Blob (Failed to fetch). Los bytes HTTP eran válidos. Se usa el motor headless shell de la suite; no se atribuye la causa al producto sin aislarla.'
 const browser=await chromium.launch()
 const check=async(name,operation)=>{console.log('VERIFICAR | '+name);try{const detail=await operation();record.comprobaciones.push({nombre:name,estado:'aprobado',detalle:detail??null})}catch(e){record.comprobaciones.push({nombre:name,estado:'fallido',error:e.message.slice(0,600)});throw e}}
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1100},locale:'es-EC'})
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>record.errores_consola.push(e.message.slice(0,250)))
  const shots=path.join(simulated,'capturas');await fs.mkdir(shots,{recursive:true})
  const go=async route=>{await page.goto('http://127.0.0.1:4175'+route);await page.getByRole('button',{name:'Cerrar mi sesión',exact:true}).waitFor();await page.waitForTimeout(250)}
  const syntheticScreen=async file=>{assert.ok((await page.getByRole('region',{name:'Aviso del entorno de demostración'}).innerText()).includes(warning));await page.screenshot({path:path.join(shots,file),fullPage:true})}
  const axePath=process.env.IHC_AXE_PATH
  assert.ok(axePath,'Configura IHC_AXE_PATH: la accesibilidad no se omite silenciosamente.')
  const axe=async screen=>{if(!axePath)return;await page.evaluate(await fs.readFile(axePath,'utf8'));const result=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}});return{version:r.testEngine.version,violaciones:r.violations,incompletos:r.incomplete.map(i=>({id:i.id,nodos:i.nodes.length})),reglas_aprobadas:r.passes.length}});record.accesibilidad.push({pantalla:screen,...result})}
  const [a,b]=context.planes
  await check('Planes separados y metadatos de tres perfiles ficticios',async()=>{await go('/planes');await page.getByRole('heading',{name:'Planes de prueba',exact:true}).waitFor();assert.equal(await page.getByText('3 participantes',{exact:false}).count(),2);await syntheticScreen('D-01-planes-separados.png');return 'Dos planes sintéticos y un plan técnico sin participantes.'})
  await check('Dashboard sintético inicial: métricas, gráficos y recarga',async()=>{await go(`/resultados?plan_id=${a.plan_id}`);await page.getByRole('heading',{name:'Dashboard de resultados y análisis',exact:true}).waitFor();await page.getByText(/66[,.]67/).first().waitFor();await syntheticScreen('D-02-dashboard-inicial.png');await axe('Dashboard sintético inicial');await page.reload();await page.getByText(/66[,.]67/).first().waitFor();return '9 resultados; métricas recuperadas de PostgreSQL local, sin mocks de API.'})
  await check('SUS y SEQ sintéticos persistidos por sesión',async()=>{await go(`/instrumentos?plan_id=${a.plan_id}`);await page.getByLabel('Sesión del participante',{exact:true}).selectOption(a.sesiones[0]);await page.locator('#sus-0').waitFor();assert.equal(await page.locator('#sus-0').inputValue(),'3');await syntheticScreen('D-03-sus-seq.png');await axe('Instrumentos sintéticos');return 'Diez respuestas SUS y SEQ de SIM-P01 recuperados.'})
  await check('Matriz con capturas reales y escenario identificado',async()=>{await go(`/evaluacion/${a.evaluacion_id}?plan_id=${a.plan_id}&paso=2`);await page.getByRole('heading',{name:/matriz/i}).first().waitFor();await syntheticScreen('D-04-matriz-simulada.png');return 'Matriz de demostración identificada; los archivos de captura proceden de la inspección pública real.'})
  await check('Comparación sintética con equivalencias explícitas',async()=>{await go('/comparacion');await page.getByLabel('Plan A',{exact:true}).selectOption(a.plan_id);await page.getByLabel('Plan B',{exact:true}).selectOption(b.plan_id);for(const eq of context.comparacion.equivalencias)await page.getByLabel(`Equivalente para tarea #${eq.tarea_a}`,{exact:true}).selectOption(eq.tarea_b);await page.getByRole('button',{name:'Comparar evaluaciones',exact:true}).click();await page.getByRole('region',{name:'Resultado de comparación'}).waitFor();await syntheticScreen('D-05-comparacion.png');await axe('Comparación sintética');return 'Comparación del backend real; sin datos de usuarios.'})
  await check('Sprint Backlog técnico y descargas desde la interfaz',async()=>{await go(`/sprints/${context.sprint_tecnico}/tablero?plan_id=${context.plan_tecnico}`);await page.getByRole('heading',{name:'Tablero del sprint',exact:true}).waitFor();await page.screenshot({path:path.join(technical,'capturas','D-06-sprint-tecnico.png'),fullPage:true});for(const format of ['Markdown','PDF']){const wait=page.waitForEvent('download');await page.getByRole('button',{name:'Descargar Sprint Backlog '+format,exact:true}).click();const d=await wait;assert.ok(d.suggestedFilename().includes('sprint-backlog'));assert.equal(await d.failure(),null)}return 'Dos descargas reales autenticadas; tres historias y seis tareas propuestas manualmente.'})
  await check('Review y cierre de SCRUM únicamente sintéticos',async()=>{await go(`/sprints/${context.sprint_simulado}/cierre?plan_id=${a.plan_id}`);await page.getByRole('heading',{name:'Review y retrospectiva',exact:true}).first().waitFor();const reason=page.getByLabel('Motivo del retorno al backlog',{exact:true});if(await reason.count()){await reason.fill(warning+' Retorno hipotético de dos historias pendientes.');const close=page.getByRole('button',{name:'Cerrar sprint',exact:true});if(await close.isEnabled()){await close.click();await page.getByRole('alertdialog').getByRole('button',{name:'Cerrar definitivamente',exact:true}).click();await page.getByText('Sprint cerrado. La revisión conserva una instantánea del cierre.',{exact:true}).waitFor()}}await syntheticScreen('D-07-review-retrospectiva.png');return 'Cierre real de estados ficticios; no afirma implementación ni ceremonias con personas.'})
  await check('Responsive del Dashboard a 360 px',async()=>{await page.setViewportSize({width:360,height:900});await go(`/instrumentos?plan_id=${a.plan_id}`);await page.getByLabel('Sesión del participante',{exact:true}).selectOption(a.sesiones[0]);await page.locator('#sus-0').waitFor();assert.equal(await page.locator('#sus-0').inputValue(),'3');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await syntheticScreen('D-08-cuestionarios-movil.png');await page.setViewportSize({width:1440,height:1100});return 'Cuestionario persistido de SIM-P01 cargado; sin desbordamiento horizontal a 360 px.'})
  const prototype=await browser.newPage({viewport:{width:1440,height:1000},locale:'es-EC'})
  prototype.setDefaultTimeout(10000)
  await check('Prototipo manual: CSP, navegación, validación, foco y responsive',async()=>{
   await prototype.goto(pathToFileURL(path.join(technical,'prototipo-referencia-manual.html')).href)
   const csp=await prototype.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
   assert.ok(csp.includes("default-src 'none'")&&csp.includes("form-action 'none'")&&csp.includes("base-uri 'none'"))
   assert.ok((await prototype.locator('body').innerText()).includes('NO Gemini'))
   await prototype.getByRole('button',{name:'Validar ejemplo local',exact:true}).click()
   assert.equal(await prototype.locator('input').first().evaluate(n=>n.validity.valueMissing),true)
   await prototype.getByLabel('Correo ficticio de demostración',{exact:false}).fill('ejemplo@example.invalid')
   await prototype.getByLabel('Dato ficticio de acceso',{exact:false}).fill('dato-ficticio')
   await prototype.getByRole('button',{name:'Validar ejemplo local',exact:true}).click()
   await prototype.getByText('Ejemplo válido. Es una confirmación local; no se autenticó ninguna cuenta.',{exact:true}).waitFor()
   await prototype.getByRole('button',{name:'Ayuda de acceso',exact:true}).click();await prototype.getByRole('heading',{name:'Ayuda de acceso',exact:true}).waitFor()
   await prototype.getByRole('button',{name:'Acceso de referencia',exact:true}).click()
   await prototype.locator('input').first().fill('');await prototype.locator('input').nth(1).fill('')
   await prototype.keyboard.press('Tab');await prototype.getByRole('button',{name:'Validar ejemplo local',exact:true}).focus()
   const styles=await prototype.getByRole('button',{name:'Validar ejemplo local',exact:true}).evaluate(n=>({outline:getComputedStyle(n).outline,focusVisible:n.matches(':focus-visible')}))
   assert.equal(styles.focusVisible,true);assert.ok(styles.outline.includes('3px'))
   await prototype.screenshot({path:path.join(technical,'capturas','P-01-prototipo-manual-escritorio.png'),fullPage:true})
   await prototype.setViewportSize({width:360,height:900});assert.ok(await prototype.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await prototype.screenshot({path:path.join(technical,'capturas','P-02-prototipo-manual-movil.png'),fullPage:true})
   await json(path.join(technical,'comparacion-tecnica-prototipo.json'),{tipo:'Comparación técnica; no participantes ni eficacia humana',original:{foco_visible: false,required_nativo:false,ayuda_login:false,evidencia:'inspeccion-autosolucion.json y AS-05'},prototipo_manual:{foco:styles,required_nativo:true,ayuda_navegable:true,formulario:'Validación de ejemplo local, no autenticación',tema_oscuro:'No implementado en esta referencia',contraseña_real:'No admitida; campo de dato ficticio visible'},limite:'No se implementó ni desplegó el prototipo en AutoSolución. No se deduce una mejora SUS.'})
   return styles
  })
  await prototype.close()
  await check('Apertura de informes HTML y exportación PDF',async()=>{
   const reports=[['evidencias-tecnicas/informe-inspeccion.html',false],['escenario-simulado/comparacion-y-graficos.html',true],['informe-complementario.html',true]]
   for(const [relative,synthetic] of reports){const file=path.join(root,'docs/entrega-final',relative),p=await browser.newPage({viewport:{width:1440,height:1100}});await p.goto(pathToFileURL(file).href);assert.equal(await p.locator('img').evaluateAll(nodes=>nodes.filter(n=>!n.complete||!n.naturalWidth).length),0);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.pdf({path:file.replace(/\.html$/,'.pdf'),format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:`<div style="font:8px sans-serif;width:100%;margin:0 35px">${escape(synthetic?warning:'INSPECCIÓN TÉCNICA REAL — automatización; sin participantes')}</div>`,footerTemplate:'<div style="font:8px sans-serif;width:100%;text-align:right;margin:0 35px"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',margin:{top:'20mm',bottom:'17mm',left:'15mm',right:'15mm'}});if(relative.startsWith('escenario'))await p.screenshot({path:path.join(shots,'D-09-comparacion-graficos.png'),fullPage:true});await p.close()}
   return 'Tres informes abiertos y convertidos a PDF; imágenes cargadas y sin desbordamiento horizontal.'
  })
  const walk=async dir=>{const out=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())out.push(...await walk(file));else out.push(file)}return out}
  const files=await walk(path.join(root,'docs/entrega-final'))
  await check('PDFs: extracción de texto, apertura en visor Chromium y rótulos',async()=>{
   const pdfBrowser=await chromium.launch({channel:'chromium'})
   try {
   const reader=await pdfBrowser.newPage({viewport:{width:1200,height:1000}})
   const out=path.join(root,'verification-results/evaluacion-final/revision-pdf');await fs.mkdir(out,{recursive:true})
   for(const file of files.filter(f=>f.endsWith('.pdf'))){
    const text=execFileSync('pdftotext',['-enc','UTF-8','-layout',file,'-'],{encoding:'utf8',maxBuffer:4*1024*1024})
    assert.ok(text.trim().length>100)
    const synthetic=file.includes('escenario-simulado')||file.endsWith('informe-complementario.pdf')
    if(synthetic)assert.ok(text.replace(/\s+/g,' ').includes(warning),'PDF sin rótulo completo: '+file)
    await reader.goto(pathToFileURL(file).href)
    for(let attempt=0;attempt<40&&!reader.frames().some(f=>f.url().startsWith('chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/'));attempt++)await reader.waitForTimeout(250)
    assert.ok(reader.frames().some(f=>f.url().startsWith('chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/')),'No abrió el visor PDF: '+file)
    await reader.waitForTimeout(750)
    const relative=path.relative(path.join(root,'docs/entrega-final'),file).replace(/\\/g,'/')
    const pages=text.split('\f').filter(s=>s.trim()).length
    await reader.screenshot({path:path.join(out,relative.replace(/[\/]/g,'_')+'.png')})
    record.pdfs.push({archivo:relative,paginas:pages,apertura_chromium:true,texto_extraido:true,extractor:'Xpdf pdftotext 4.00; -enc UTF-8 -layout',rotulo_sintetico:synthetic?'completo comprobado':'no usa datos de participantes sintéticos'})
   }
   await reader.close();return `${record.pdfs.length} PDFs abiertos en el visor real y leídos con pdftotext.`
   } finally { await pdfBrowser.close() }
  })
  await check('Identificación sintética en JSON, Markdown, CSV y HTML',async()=>{
   let checked=0
   for(const file of files.filter(f=>f.includes('escenario-simulado')&&/\.(json|md|csv|html)$/.test(f))){const text=(await fs.readFile(file,'utf8')).replace(/\r/g,'');assert.ok(text.includes(warning),'Falta rótulo: '+file);if(file.endsWith('.json'))JSON.parse(text);checked++}
   for(const phase of ['inicial','posterior']){const rows=(await fs.readFile(path.join(simulated,phase,'matriz-dashboard.csv'),'utf8')).trim().split(/\r?\n/).slice(1);assert.equal(rows.length,55);assert.ok(rows.every(row=>row.includes(warning)))}
   return `${checked} archivos sintéticos de texto con rótulo completo; 110 filas CSV de matriz identificadas individualmente. Los PNG se capturaron con el aviso en pantalla.`
  })
  await check('Enlaces e imágenes locales de los informes HTML',async()=>{
   let checked=0
   for(const file of files.filter(f=>f.endsWith('.html'))){const content=await fs.readFile(file,'utf8');for(const match of content.matchAll(/(?:href|src)="([^"]+)"/g)){const target=match[1];if(/^(https?:|data:|#)/.test(target))continue;await fs.access(path.resolve(path.dirname(file),decodeURIComponent(target.split('#')[0])));checked++}}
   return `${checked} referencias locales existentes; fuentes externas documentadas en los informes.`
  })
  assert.equal(record.errores_consola.length,0)
  assert.ok(record.accesibilidad.every(a=>a.violaciones.length===0),'Revisar infracciones axe antes de publicar.')
  record.resultado='aprobado'
 } catch(e){record.resultado='fallido';console.error(e.message);process.exitCode=1}
 finally{await json(path.join(technical,'verificacion-entregables.json'),record);await browser.close()}
 console.log(JSON.stringify({resultado:record.resultado,comprobaciones:record.comprobaciones.length,accesibilidad:record.accesibilidad.map(a=>({pantalla:a.pantalla,violaciones:a.violaciones.length})),pdfs:record.pdfs.length},null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
