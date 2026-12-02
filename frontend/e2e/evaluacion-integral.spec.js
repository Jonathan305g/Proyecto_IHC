import { test, expect } from '@playwright/test'
import { setupEvaluation, loginEvaluation } from './support/evaluation-fixtures.js'
test('Evaluacion: crear desde un plan con campos explicados y recuperar su contexto', async ({
  page,
}) => {
  const state = await setupEvaluation(page)
  await loginEvaluation(page, '/evaluacion?plan_id=1')
  await page.getByRole('button', { name: 'Nueva evaluación de interfaz', exact: true }).click()
  await page.getByLabel('Nombre de la evaluación', { exact: true }).fill('Evaluación del portal')
  await page
    .getByLabel('Interfaz o pantalla evaluada', { exact: true })
    .fill('Formulario de reserva')
  await page
    .getByLabel('Personas, objetivo y contexto de uso', { exact: true })
    .fill('Estudiantes que reservan desde un teléfono móvil.')
  await page
    .getByRole('button', { name: 'Crear evaluación y añadir capturas', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Evaluación del portal', exact: true })
  ).toBeVisible()
  expect(state.items).toHaveLength(2)
  await page.reload()
  await expect(page.getByText('Formulario de reserva', { exact: true })).toBeVisible()
})
test('Evaluacion: optimizar y guardar una captura; conservarla al recargar', async ({ page }) => {
  const state = await setupEvaluation(page)
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=1')
  await page.getByLabel('Nombre de la pantalla', { exact: true }).fill('Confirmación de reserva')
  const bytes = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 400
    c.height = 200
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 400, 200)
    ctx.fillStyle = 'black'
    ctx.font = '22px sans-serif'
    ctx.fillText('Confirmar reserva', 20, 80)
    return c.toDataURL('image/png').split(',')[1]
  })
  await page
    .getByLabel('Captura de pantalla', { exact: true })
    .setInputFiles({
      name: 'pantalla.png',
      mimeType: 'image/png',
      buffer: Buffer.from(bytes, 'base64'),
    })
  await expect(page.getByText('Captura preparada:', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Guardar captura', exact: true }).click()
  await expect(
    page.getByText('Captura guardada. Continúa con la matriz de evaluación.')
  ).toBeVisible()
  expect(state.study.capturas).toHaveLength(1)
  await page.reload()
  await expect(
    page.getByRole('img', { name: 'Confirmación de reserva', exact: true })
  ).toBeVisible()
})
test('Evaluacion: apoyo visual requiere seleccion y privacidad; propuesta necesita revision humana', async ({
  page,
}) => {
  const state = await setupEvaluation(page, { capture: true })
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=2')
  await page.getByText('Solicitar apoyo de IA con las capturas', { exact: true }).click()
  const action = page.getByRole('button', { name: 'Analizar criterios seleccionados', exact: true })
  await expect(action).toBeDisabled()
  await page.getByLabel('Incluir N02 en análisis visual', { exact: true }).check()
  await page
    .getByLabel(
      'Revisé las capturas, los nombres y el contexto y confirmo que puedo enviarlos a Gemini.',
      { exact: true }
    )
    .check()
  await action.click()
  await expect(page.getByText('Propuestas visuales guardadas.', { exact: false })).toBeVisible()
  expect(state.study.filas[0].estado).toBe('pendiente')
  expect(state.analysisCalls).toBe(1)
  await page.getByRole('button', { name: 'Usar propuesta en el formulario', exact: true }).click()
  await expect(page.getByLabel('Cómo comprobarás la mejora', { exact: true })).toHaveValue('')
  await page
    .getByLabel('Cómo comprobarás la mejora', { exact: true })
    .fill('Se ve la etiqueta del campo y puede comprenderse la entrada.')
  await page.getByRole('button', { name: 'Guardar revisión del criterio', exact: true }).click()
  await expect(page.getByText('Revisión guardada.', { exact: false })).toBeVisible()
  expect(state.study.filas[0].estado).toBe('no_cumple')
  await page.reload()
  await expect(page.getByLabel('Cómo comprobarás la mejora', { exact: true })).toHaveValue(
    'Se ve la etiqueta del campo y puede comprenderse la entrada.'
  )
})
test('Evaluacion: fallo de guardado conserva datos y aviso de salida protege la revision', async ({
  page,
}) => {
  await setupEvaluation(page, { failSave: true })
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=2')
  await page.getByLabel('Resultado de tu revisión', { exact: true }).selectOption('no_verificable')
  await page
    .getByLabel('Evidencia o justificación', { exact: true })
    .fill('Falta realizar una prueba con teclado.')
  await page.getByRole('button', { name: 'Guardar revisión del criterio', exact: true }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'No se pudo guardar por conexión.' })
  ).toBeVisible()
  await expect(page.getByLabel('Evidencia o justificación', { exact: true })).toHaveValue(
    'Falta realizar una prueba con teclado.'
  )
  await page
    .getByRole('navigation', { name: 'Pasos de la evaluación' })
    .getByRole('link', { name: '4 Propuesta visual' })
    .click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await page.getByRole('button', { name: 'Seguir editando', exact: true }).click()
  await expect(page.getByLabel('Evidencia o justificación', { exact: true })).toHaveValue(
    'Falta realizar una prueba con teclado.'
  )
})
test('Evaluacion: SUS completo y SEQ guardan puntuaciones; ausencias no son ceros', async ({
  page,
}) => {
  const state = await setupEvaluation(page)
  await loginEvaluation(page, '/instrumentos?plan_id=1')
  await page.getByLabel('Sesión del participante', { exact: true }).selectOption('1')
  await expect(page.getByText('SUS: 0 de 10 respuestas.', { exact: false })).toBeVisible()
  await page.getByLabel('Confirmar reserva', { exact: true }).selectOption('6')
  for (let i = 0; i < 10; i++) await page.locator(`#sus-${i}`).selectOption(i % 2 ? '1' : '5')
  await expect(page.getByText('Puntuación: 100/100.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Guardar respuestas recogidas', exact: true }).click()
  await expect(page.getByText('Cuestionario guardado.', { exact: false })).toBeVisible()
  expect(state.questionnaire.sus_puntuacion).toBe(100)
  await page.reload()
  await page.getByLabel('Sesión del participante', { exact: true }).selectOption('1')
  await expect(page.locator('#sus-0')).toHaveValue('5')
})
test('Evaluacion: generar propuesta, validar formulario, navegar y descargar HTML', async ({
  page,
}) => {
  const state = await setupEvaluation(page, { capture: true, reviewed: true })
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=4')
  await page
    .getByLabel(
      'Revisé las capturas, el contexto y las mejoras seleccionadas y confirmo que puedo enviarlos a Gemini.',
      { exact: true }
    )
    .check()
  await page.getByRole('button', { name: 'Generar nueva interfaz con Gemini', exact: true }).click()
  const frame = page.frameLocator('iframe[title="Vista previa de la interfaz mejorada"]')
  await expect(frame.getByRole('heading', { name: 'Confirmar reserva', exact: true })).toBeVisible()
  expect(state.prototypeCalls).toBe(1)
  await frame.getByRole('button', { name: 'Confirmar reserva', exact: true }).last().click()
  await expect(frame.getByRole('status')).toBeEmpty()
  await frame.getByLabel('Correo de confirmación', { exact: false }).fill('prueba@example.com')
  await frame.getByRole('button', { name: 'Confirmar reserva', exact: true }).last().click()
  await expect(frame.getByRole('status')).toHaveText('Vista previa: Reserva registrada en la propuesta.')
  await frame.getByRole('button', { name: 'Consultar reserva', exact: true }).click()
  await expect(frame.getByRole('heading', { name: 'Consultar reserva', exact: true })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar HTML de esta versión', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('propuesta-1.html')
})
test('Evaluacion: movil 360px y exportaciones mantienen el contenido dentro de la pantalla', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await setupEvaluation(page, { reviewed: true })
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=5')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  )
  for (const label of [
    'Descargar evaluación PDF',
    'Descargar evaluación Markdown',
    'Descargar matriz CSV',
  ]) {
    const d = page.waitForEvent('download')
    await page.getByRole('button', { name: label, exact: true }).click()
    await d
  }
})
test('Evaluacion: generación fallida identifica la versión anterior y conserva su descarga', async ({ page }) => {
  await setupEvaluation(page, { capture: true, reviewed: true })
  await loginEvaluation(page, '/evaluacion/1?plan_id=1&paso=4')
  const consent = page.getByLabel('Revisé las capturas, el contexto y las mejoras seleccionadas y confirmo que puedo enviarlos a Gemini.', { exact: true })
  await consent.check()
  await page.getByRole('button', { name: 'Generar nueva interfaz con Gemini', exact: true }).click()
  const frame = page.frameLocator('iframe[title="Vista previa de la interfaz mejorada"]')
  await expect(frame.getByRole('heading', { name: 'Confirmar reserva', exact: true })).toBeVisible()
  await page.route('**/evaluaciones/1/prototipos', route => route.fulfill({ status: 503, json: { message: 'La respuesta nueva tiene una estructura inválida.' } }))
  await consent.check()
  await page.getByRole('button', { name: 'Generar nueva interfaz con Gemini', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'La solicitud nueva no se guardó.' })).toContainText('versión anterior guardada')
  await expect(frame.getByRole('heading', { name: 'Confirmar reserva', exact: true })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar HTML de esta versión', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('propuesta-1.html')
})
