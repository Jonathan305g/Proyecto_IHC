import { test, expect } from '@playwright/test'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { construirPrototipoLocal, validarPrototipo, renderPrototipo } = require('../../backend/dist/evaluacion/prototipo')
const improvements = [{ codigo: 'N06', mejora: 'Etiquetar el selector de orden' }]
const build = () => construirPrototipoLocal({ interfaz: 'IA AutoSolución · Taller Andes', contexto: 'Contexto privado que no debe aparecer en el producto' }, improvements)
async function open(page, spec) {
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.setContent(renderPrototipo(validarPrototipo(spec, ['N06'])))
  return errors
}
test('HTML: buscar, limpiar, combinar filtros y recorrer el diagnóstico por teclado', async ({ page }) => {
  const errors = await open(page, build())
  await expect(page.getByText('Resultados: 3 de 3', { exact: true })).toBeVisible()
  await page.getByLabel('Buscar cliente').fill('inexistente')
  await expect(page.getByText('Resultados: 0 de 3', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Limpiar filtros', exact: true }).first().click()
  await expect(page.getByText('Resultados: 3 de 3', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Seguimiento de servicios', exact: true }).click()
  await page.getByLabel('Fase', { exact: true }).selectOption({ label: 'Reparación' })
  await expect(page.getByText('Resultados: 1 de 2', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Diagnóstico', exact: true }).click()
  const consult = page.getByRole('button', { name: 'Consultar diagnóstico', exact: true })
  await expect(consult).toBeDisabled()
  await page.getByLabel('Orden de servicio', { exact: false }).selectOption('OT-002')
  await expect(page.getByRole('cell', { name: 'Revisión del sistema eléctrico', exact: true })).toBeVisible()
  await expect(consult).toBeEnabled()
  await page.getByRole('tab', { name: 'Diagnóstico', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Evidencias', exact: true })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toContainText('no contiene archivos adjuntos')
  await page.getByLabel('Orden de servicio', { exact: false }).selectOption('')
  await expect(consult).toBeDisabled()
  await page.setViewportSize({ width: 360, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  expect(errors).toEqual([])
})
test('HTML: opciones reordenadas seleccionan el registro por su identidad en versiones nuevas y antiguas', async ({ page }) => {
  for (const legacy of [false, true]) {
    const spec = build(), detail = spec.pantallas[2]
    detail.campos[0].opciones.reverse(); detail.campos[0].valores.reverse()
    if (legacy) delete detail.campos[0].valores
    const errors = await open(page, spec)
    await page.getByRole('button', { name: 'Diagnóstico', exact: true }).click()
    await page.getByLabel('Orden de servicio', { exact: false }).selectOption({ label: 'OT-002 · Vehículo 02' })
    await expect(page.getByRole('cell', { name: 'OT-002', exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: '$30,00', exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'OT-001', exact: true })).toHaveCount(0)
    expect(errors).toEqual([])
  }
})
test('HTML: IDs del modelo no colisionan con datos, contenido ni campos del controlador', async ({ page }) => {
  const spec = build()
  spec.pantallas.forEach((s, i) => { s.id = ['datos-propuesta', 'principal', 'pantalla-0-campo-0'][i] })
  const errors = await open(page, spec)
  await page.getByLabel('Buscar cliente').fill('CLI-002')
  await expect(page.getByText('Resultados: 1 de 3', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Diagnóstico', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Diagnóstico', exact: true })).toBeFocused()
  expect(await page.locator('[id]').evaluateAll(nodes => new Set(nodes.map(n => n.id)).size === nodes.length)).toBe(true)
  expect(errors).toEqual([])
})
test('HTML: detalle genérico, registros vacíos y móvil mantienen navegación y estados útiles', async ({ page }) => {
  const spec = build()
  spec.marca = 'Biblioteca Campus'; spec.titulo = 'Biblioteca Campus'; spec.resumen = 'Catálogo de libros'
  spec.pantallas = [{ ...spec.pantallas[2], titulo: 'Consultar libro', descripcion: 'Consulta la información del libro.', accion: 'Consultar libro', columnas: ['Código', 'Título', 'Estado'], filas: [['LIB-1', 'Historia de la ciencia', 'Disponible']], campos: [{ etiqueta: 'Libro', tipo: 'select', ayuda: 'Elige un libro del catálogo.', requerido: true, opciones: ['Historia de la ciencia'], valores: ['LIB-1'] }], tarjetas: [] }]
  const errors = await open(page, spec)
  await page.getByRole('combobox', { name: /^Libro/ }).selectOption('LIB-1')
  await expect(page.getByRole('cell', { name: 'Historia de la ciencia', exact: true })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Detalle', exact: true })).toBeVisible()
  await expect(page.getByText('Órdenes de servicio', { exact: true })).toHaveCount(0)
  spec.pantallas[0].filas = []; spec.pantallas[0].campos[0].opciones = []; spec.pantallas[0].campos[0].valores = []
  await open(page, spec)
  await expect(page.getByRole('button', { name: 'Consultar libro', exact: true }).last()).toBeDisabled()
  await expect(page.getByRole('status')).toContainText('No hay registros disponibles')
  await page.setViewportSize({ width: 360, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  expect(errors).toEqual([])
})
