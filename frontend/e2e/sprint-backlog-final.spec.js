import { test, expect } from '@playwright/test'
import { setupProduct, loginProduct } from './support/sprint4-fixtures.js'

const draft = { version_fuente: 1, estado: 'completado', modelo: 'gemini-controlado', borrador: { historias: [{ historia_id: '1', titulo: 'Confirmación accesible', descripcion: 'Como evaluador quiero confirmar el guardado para continuar con seguridad.', prioridad: 1, criterio_aceptacion: 'La confirmación aparece después de guardar.', tareas: ['Implementar aviso accesible', 'Verificar persistencia del aviso'] }] } }

test('Entrega final: borrador recuperable y revisión por teclado antes de guardar una tarea', async ({ page }) => {
 const state = await setupProduct(page, { seedSprint: true })
 let calls = 0
 await page.route('**/sprints-producto/1/borrador-ia', async route => {
  calls++; expect(route.request().headers().authorization).toMatch(/^Bearer /)
  expect(route.request().postDataJSON()).toMatchObject({ version: 1, historia_ids: ['1'], privacidad_confirmada: true })
  state.sprints[0].eventos.unshift({ id: '80', accion: 'borrador_ia', detalle: draft, registrado_en: new Date().toISOString() })
  return route.fulfill({ json: draft })
 })
 await loginProduct(page, '/sprints/1/tablero?plan_id=1')
 const assistant = page.getByRole('region', { name: 'Asistente del Sprint Backlog' })
 const generate = assistant.getByRole('button', { name: 'Generar borrador del Sprint Backlog', exact: true })
 await expect(generate).toBeDisabled()
 await assistant.getByLabel('#1 · Confirmación persistente', { exact: true }).check()
 await assistant.getByText('Revisar los textos de origen antes de enviarlos', { exact: true }).click()
 await expect(assistant.getByText('Confirmar guardado', { exact: true })).toBeVisible()
 await assistant.getByLabel('Revisé los textos seleccionados', { exact: false }).check()
 await generate.click()
 await expect(assistant.getByText('Prioridad propuesta: 1 (1 es la más alta).', { exact: true })).toBeVisible()
 expect(state.sprints[0].tareas).toHaveLength(2)
 await page.reload()
 await expect(assistant.getByText('Implementar aviso accesible', { exact: false })).toBeVisible()
 const useTask = assistant.getByRole('button', { name: 'Revisar tarea 1 de historia #1', exact: true })
 await useTask.focus(); await page.keyboard.press('Enter')
 await expect(page.getByLabel('Título de la nueva tarea', { exact: true })).toHaveValue('Implementar aviso accesible')
 await expect(page.getByLabel('Título de la nueva tarea', { exact: true })).toBeFocused()
 expect(state.sprints[0].tareas).toHaveLength(2)
 await page.getByLabel('Título de la nueva tarea', { exact: true }).fill('Implementar aviso revisado')
 await page.getByRole('button', { name: 'Agregar tarea', exact: true }).click()
 await expect(page.getByRole('heading', { name: '#3 · Implementar aviso revisado', exact: true })).toBeVisible()
 await page.reload(); await expect(page.getByRole('heading', { name: '#3 · Implementar aviso revisado', exact: true })).toBeVisible()
 expect(calls).toBe(1)
 await page.setViewportSize({ width: 360, height: 800 })
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
})

test('Entrega final: error de Gemini conserva el tablero y permite recuperar una confirmación perdida', async ({ page }) => {
 const state = await setupProduct(page, { seedSprint: true })
 await page.route('**/sprints-producto/1/borrador-ia', async route => {
  state.sprints[0].eventos.unshift({ id: '80', accion: 'borrador_ia', detalle: draft, registrado_en: new Date().toISOString() })
  return route.fulfill({ status: 503, json: { message: 'Confirmación de Gemini perdida' } })
 })
 await loginProduct(page, '/sprints/1/tablero?plan_id=1')
 const assistant = page.getByRole('region', { name: 'Asistente del Sprint Backlog' })
 await assistant.getByLabel('#1 · Confirmación persistente', { exact: true }).check()
 await assistant.getByLabel('Revisé los textos seleccionados', { exact: false }).check()
 await assistant.getByRole('button', { name: 'Generar borrador del Sprint Backlog', exact: true }).click()
 await expect(assistant.getByRole('alert')).toContainText('Confirmación de Gemini perdida')
 expect(state.sprints[0].tareas).toHaveLength(2)
 await page.getByRole('button', { name: 'Actualizar tablero', exact: true }).click()
 await expect(assistant.getByText('Prioridad propuesta: 1 (1 es la más alta).')).toBeVisible()
})

test('Entrega final: descargas del Sprint Backlog con versión, espera visible y fallo recuperable', async ({ page }) => {
 await setupProduct(page, { seedSprint: true })
 let fail = false
 await page.route('**/sprints-producto/1/exportar/*?version=*', async route => {
  expect(route.request().headers().authorization).toMatch(/^Bearer /)
  expect(new URL(route.request().url()).searchParams.get('version')).toBe('1')
  await new Promise(resolve => setTimeout(resolve, 300))
  if (fail) return route.fulfill({ status: 409, json: { message: 'El sprint cambió. Actualiza el tablero.' } })
  const isPdf = new URL(route.request().url()).pathname.endsWith('/pdf')
  return route.fulfill({ contentType: isPdf ? 'application/pdf' : 'text/markdown', headers: { 'Content-Disposition': `attachment; filename="sprint-backlog-1-v1.${isPdf ? 'pdf' : 'md'}"` }, body: isPdf ? '%PDF-1.7\n%%EOF' : '# Sprint Backlog\nTarea guardada' })
 })
 await loginProduct(page, '/sprints/1/tablero?plan_id=1')
 for (const format of ['Markdown', 'PDF']) {
  const button = page.getByRole('button', { name: `Descargar Sprint Backlog ${format}`, exact: true })
  const waiting = page.waitForEvent('download'); await button.click()
  await expect(page.getByText('Descargando Sprint Backlog…', { exact: true })).toBeVisible(); await expect(button).toBeDisabled()
  expect((await waiting).suggestedFilename()).toBe(`sprint-backlog-1-v1.${format === 'PDF' ? 'pdf' : 'md'}`)
  await expect(button).toBeEnabled()
 }
 fail = true
 await page.getByRole('button', { name: 'Descargar Sprint Backlog PDF', exact: true }).click()
 await expect(page.getByRole('alert')).toContainText('El sprint cambió')
 await expect(page.getByRole('button', { name: 'Descargar Sprint Backlog PDF', exact: true })).toBeEnabled()
})
