import { test, expect } from '@playwright/test'
import { setupProduct, loginProduct } from './support/sprint4-fixtures.js'

test('Primer sprint: estimar, asignar, revisar, guardar y recuperar un plan real desde el estado vacío', async ({ page }) => {
  const state = await setupProduct(page, { emptyMembers: true, unestimated: true })
  await loginProduct(page, '/sprints?plan_id=1')
  const guide = page.getByRole('region', { name: 'Preparar el primer sprint', exact: true })
  const prepare = guide.getByRole('button', { name: 'Preparar con historias estimadas', exact: true })
  await expect(prepare).toBeDisabled()
  for (const [id, points] of [['1', '3'], ['2', '5']]) {
    await guide.getByLabel(`Puntos de historia #${id}`, { exact: false }).fill(points)
    await guide.getByRole('button', { name: `Guardar puntos de historia #${id}`, exact: true }).click()
    await expect(guide.getByLabel(`Puntos de historia #${id}`, { exact: false })).toHaveCount(0)
  }
  await expect(prepare).toBeDisabled()
  await page.getByLabel('Alias del responsable', { exact: true }).fill('Equipo Grupo 6')
  await page.getByRole('button', { name: 'Agregar responsable', exact: true }).click()
  await expect(prepare).toBeEnabled()
  await prepare.click()
  expect(state.sprints).toHaveLength(0) // preparar todavía no guarda
  await expect(page.getByLabel('Capacidad en puntos')).toHaveValue('8')
  await expect(page.getByLabel('Responsable de historia #1', { exact: true })).toHaveValue('1')
  await page.getByLabel('Objetivo del sprint').fill('Mejorar confirmaciones y recuperación de filtros')
  await page.getByRole('button', { name: 'Guardar planificación', exact: true }).click()
  await expect(page.getByText('Sprint #1 guardado:', { exact: false })).toBeVisible()
  expect(state.sprints).toHaveLength(1)
  expect(state.sprints[0].estado).toBe('planificado')
  expect(state.sprints[0].avance.puntos_entregados).toBe(0)
  await page.reload()
  await expect(guide).toHaveCount(0)
  await page.getByRole('link', { name: 'Abrir tablero #1', exact: true }).click()
  await page.getByLabel('Título de la nueva tarea', { exact: true }).fill('Implementar y comprobar confirmación')
  await page.getByRole('button', { name: 'Agregar tarea', exact: true }).click()
  await expect(page.getByRole('heading', { name: '#1 · Implementar y comprobar confirmación', exact: true })).toBeVisible()
  expect(state.sprints[0].tareas[0].estado).toBe('pendiente')
  await page.reload()
  await expect(page.getByRole('heading', { name: '#1 · Implementar y comprobar confirmación', exact: true })).toBeVisible()
})
