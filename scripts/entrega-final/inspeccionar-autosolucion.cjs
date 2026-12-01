const fs = require('node:fs/promises')
const path = require('node:path')
const { performance } = require('node:perf_hooks')
const { chromium } = require('../../frontend/node_modules/playwright')
const root = path.resolve(__dirname, '../..')
const destination = path.join(root, 'docs/entrega-final/evidencias-tecnicas')
const url = 'https://autosolucion-mecanica-a8194d62bbbf.herokuapp.com/login'

async function main() {
 await fs.mkdir(path.join(destination, 'capturas'), { recursive: true })
 const browser = await chromium.launch()
 const record = { fecha: new Date().toISOString(), alcance: 'Inspección técnica real de la pantalla pública. No es una prueba con participantes.', url, acciones: [], mensajes_consola: [], solicitudes_mutacion_bloqueadas: [], capturas: [], credenciales_utilizadas: false }
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale: 'es-EC' })
  page.setDefaultTimeout(10000)
  // La inspección pública nunca autentica, instala software ni modifica registros.
  await page.route('**/*', route => {
   if (!['GET', 'HEAD'].includes(route.request().method())) {
    record.solicitudes_mutacion_bloqueadas.push({ metodo: route.request().method(), destino: new URL(route.request().url()).pathname })
    return route.abort('blockedbyclient')
   }
   return route.continue()
  })
  page.on('pageerror', error => record.mensajes_consola.push({ tipo: 'pageerror', mensaje: error.message.slice(0, 300) }))
  const start = performance.now(), response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
  record.http = response.status(); record.titulo = await page.title(); record.duracion_carga_automatizacion_ms = Math.round(performance.now() - start)
  const shot = async name => { await page.screenshot({ path: path.join(destination, 'capturas', name), fullPage: true }); record.capturas.push('capturas/' + name) }
  await shot('AS-01-login-escritorio.png')
  record.inventario = await page.evaluate(() => ({
   idioma: document.documentElement.lang,
   encabezados: [...document.querySelectorAll('h1,h2,h3')].map(n => ({ nivel: n.tagName, texto: n.textContent.trim() })),
   campos: [...document.querySelectorAll('input')].map(n => ({ id: n.id, tipo: n.type, nombre: n.name, requerido: n.required, autocomplete: n.autocomplete, etiqueta: n.labels?.[0]?.textContent.trim(), aria_label: n.getAttribute('aria-label'), placeholder: n.placeholder })),
   botones: [...document.querySelectorAll('button')].map(n => ({ texto: n.textContent.trim(), tipo: n.type, titulo: n.title, aria_label: n.getAttribute('aria-label'), html: n.outerHTML.slice(0, 600) })),
   enlaces: [...document.querySelectorAll('a')].map(n => ({ texto: n.textContent.trim(), href: n.getAttribute('href') })),
   landmarks: [...document.querySelectorAll('main,nav,[role=main]')].map(n => n.tagName),
  }))
  const task = async (id, descripcion, action) => {
   console.log('INSPECCION | ' + id + ' | ' + descripcion)
   const began = performance.now()
   try { record.acciones.push({ id, descripcion, tipo_tiempo: 'automatización; no tiempo humano', ...await action(), duracion_automatizacion_ms: Math.round(performance.now() - began) }) }
   catch (e) { record.acciones.push({ id, descripcion, resultado: 'fallido', error: e.message.slice(0, 250), duracion_automatizacion_ms: Math.round(performance.now() - began) }) }
  }
  await task('AT-01', 'Alternar el modo oscuro y restaurar el tema inicial', async () => {
   const before = await page.locator('html').getAttribute('data-theme'), bodyBefore = await page.locator('body').evaluate(n => getComputedStyle(n).backgroundColor)
   await page.getByRole('button', { name: /Modo oscuro/i }).click()
   const after = await page.locator('html').getAttribute('data-theme'), bodyAfter = await page.locator('body').evaluate(n => getComputedStyle(n).backgroundColor)
   const pressed = await page.getByRole('button', { name: /Modo claro/i }).getAttribute('aria-pressed')
   await shot('AS-02-login-oscuro.png')
   const labelAfter = await page.getByRole('button', { name: /Modo claro/i }).textContent()
   await page.getByRole('button', { name: /Modo claro/i }).click()
   return { resultado: pressed === 'true' ? 'completado' : 'no_completado', before, after, bodyBefore, bodyAfter, aria_pressed_oscuro: pressed, etiqueta_final_alternativa: labelAfter.trim() }
  })
  await task('AT-02', 'Alternar la visibilidad del campo de contraseña sin enviar credenciales', async () => {
   const input = page.locator('input[autocomplete="current-password"]')
   // El inventario permite localizar el control por su contenedor, sin probar claves.
   const candidate = page.getByRole('button', { name: 'Mostrar contraseña', exact: true })
   const count = await candidate.count()
   if (count !== 1) return { resultado: 'no_completado', motivo: 'Control no localizado de forma unívoca', controles: count }
   const name = await candidate.evaluate(n => ({ aria: n.getAttribute('aria-label'), title: n.title, texto: n.textContent.trim(), expanded: n.getAttribute('aria-pressed') }))
   await candidate.click()
   const visible = await input.getAttribute('type')
   await page.getByRole('button', { name: 'Ocultar contraseña', exact: true }).click()
   const restored = await input.getAttribute('type')
   await shot('AS-03-control-contrasena.png')
   return { resultado: visible === 'text' && restored === 'password' ? 'completado' : 'no_completado', visible, restaurado: restored, nombre_control: name }
  })
  await task('AT-03', 'Intentar continuar con el formulario vacío y comprobar la validación local', async () => {
   await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click()
   await page.waitForTimeout(200)
   const validity = await page.locator('input').evaluateAll(nodes => nodes.map(n => ({ id: n.id, valido: n.validity.valid, falta_valor: n.validity.valueMissing, mensaje: n.validationMessage })))
   const focus = await page.evaluate(() => ({ id: document.activeElement.id, tag: document.activeElement.tagName }))
   const texto = await page.locator('main').innerText()
   const errores = texto.split('\n').filter(s => /ingresa|obligatorio|requerid|completa/i.test(s))
   const aria = await page.locator('input').evaluateAll(nodes => nodes.map(n => ({ tipo: n.type, required: n.required, aria_required: n.getAttribute('aria-required'), aria_invalid: n.getAttribute('aria-invalid') })))
   await shot('AS-04-validacion-vacia.png')
   return { resultado: validity.some(n => n.falta_valor) || errores.length ? 'completado' : 'no_completado', tipo_validacion: 'personalizada en React, no required nativo', campos: validity, errores_visibles: errores, atributos: aria, foco: focus, permanencia_login: page.url() === url }
  })
  record.teclado = []
  await page.reload({ waitUntil: 'networkidle' })
  const focusStyle = n => { const c = getComputedStyle(n); return { outline: c.outline, outlineOffset: c.outlineOffset, boxShadow: c.boxShadow, border: c.border, background: c.backgroundColor, color: c.color, filter: c.filter, transform: c.transform } }
  record.foco_boton_antes = await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).evaluate(focusStyle)
  for (let i = 0; i < 9; i++) {
   await page.keyboard.press('Tab')
   record.teclado.push(await page.evaluate(() => { const n = document.activeElement, c = getComputedStyle(n); return { tag: n.tagName, id: n.id, texto: n.tagName === 'INPUT' ? n.type : n.textContent.trim().slice(0, 70), aria_label: n.getAttribute('aria-label'), outline: c.outline, box_shadow: c.boxShadow } }))
  }
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).focus()
  record.foco_boton_despues = await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).evaluate(focusStyle)
  record.boton_en_foco = await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).evaluate(n => n === document.activeElement && n.matches(':focus-visible'))
  await shot('AS-05-foco-teclado.png')
  record.responsive = []
  for (const width of [360, 768, 1440]) {
   await page.setViewportSize({ width, height: 900 })
   record.responsive.push(await page.evaluate(() => ({ ancho: innerWidth, contenido: document.documentElement.scrollWidth, desbordamiento: document.documentElement.scrollWidth > innerWidth + 1 })))
   if (width === 360) await shot('AS-06-login-movil.png')
  }
  const axePath = process.env.IHC_AXE_PATH
  await fs.writeFile(path.join(destination, 'inspeccion-autosolucion.json'), JSON.stringify(record, null, 2) + '\n')
  if (axePath) {
   // Instrumentación de auditoría por DevTools; se conserva la CSP del sitio.
   await page.evaluate(await fs.readFile(axePath, 'utf8'))
   record.axe = await page.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } }); return { version: r.testEngine.version, violaciones: r.violations, incompletos: r.incomplete, reglas_aprobadas: r.passes.map(p => p.id) } })
  } else record.axe = { estado: 'omitido', motivo: 'IHC_AXE_PATH no configurado' }
  await fs.writeFile(path.join(destination, 'inspeccion-autosolucion.json'), JSON.stringify(record, null, 2) + '\n')
  console.log(JSON.stringify({ http: record.http, acciones: record.acciones, responsive: record.responsive, violaciones_axe: record.axe.violaciones?.map(v => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length })) }, null, 2))
 } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
