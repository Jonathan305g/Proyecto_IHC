const fs = require('node:fs/promises')
const path = require('node:path')
require('reflect-metadata')
async function main() {
  const file = path.join(__dirname, '../migrations/20261130000000_evaluacion_integral.sql')
  const arg = process.argv[2]
  if (!arg) {
    console.log(
      'Preparado: evaluacion integral, matrices, capturas, SUS/SEQ y propuestas visuales.'
    )
    console.log(
      'Aplicar: node --env-file=backend/.env backend/scripts/migrate-evaluation.cjs --apply'
    )
    return
  }
  if (process.argv.length !== 3 || !['--apply', '--check'].includes(arg))
    throw Error('Argumento invalido')
  const { DatabaseService } = require('../dist/database.service'),
    db = new DatabaseService()
  try {
    if (arg === '--apply') {
      await db.query(await fs.readFile(file, 'utf8'))
      console.log('OK | Migracion de evaluacion aplicada; registros previos conservados.')
    }
    const { rows } = await db.query(
      "SELECT c.relname,c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname LIKE 'evaluacion_%' AND c.relkind='r'"
    )
    const expected = [
      'evaluacion_estudios',
      'evaluacion_capturas',
      'evaluacion_filas',
      'evaluacion_cuestionarios',
      'evaluacion_ejecuciones',
      'evaluacion_prototipos',
    ]
    if (expected.some((t) => !rows.some((r) => r.relname === t && r.relrowsecurity)))
      throw Error('Esquema incompleto')
    console.log('APROBADO | Seis tablas de evaluacion instaladas y protegidas.')
  } finally {
    await db.onModuleDestroy()
  }
}
main().catch(() => {
  console.error(
    'PENDIENTE | No se verifico la migracion. Revisa conexion, TLS, permisos y las migraciones anteriores, sin publicar credenciales.'
  )
  process.exitCode = 1
})
