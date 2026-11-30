import { BadRequestException } from '@nestjs/common'
import { createHash } from 'node:crypto'
import { fields, id, object, text } from '../validation'
import { redactarDatosDirectos } from '../analisis-ia/contrato'
import { ESTADOS_MATRIZ, METODOS } from './catalogo'
export function entero(v: unknown, nombre: string, min: number, max: number): number {
  if (!Number.isSafeInteger(v) || Number(v) < min || Number(v) > max)
    throw new BadRequestException(`${nombre}: utiliza un entero entre ${min} y ${max}.`)
  return v as number
}
export const version = (v: unknown) => entero(v, 'La versión del registro', 1, 2147483647)
export function uuid(v: unknown): string {
  if (
    typeof v !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)
  )
    throw new BadRequestException(
      'La identificación de la solicitud no es válida. Recarga la página.'
    )
  return v.toLowerCase()
}
export function opcion(v: unknown, permitidos: readonly string[], nombre: string): string {
  if (typeof v !== 'string' || !permitidos.includes(v))
    throw new BadRequestException(`Selecciona una opción válida para ${nombre}.`)
  return v
}
export function opcional(v: unknown, nombre: string, max: number): string {
  return v == null || v === '' ? '' : text(v, nombre, max)
}
export function lista<T>(v: unknown, max: number, parse: (v: unknown) => T): T[] {
  if (!Array.isArray(v) || v.length > max)
    throw new BadRequestException(`Se esperaba una lista de hasta ${max} elementos.`)
  const out = v.map(parse)
  if (new Set(out.map((x) => JSON.stringify(x))).size !== out.length)
    throw new BadRequestException('La selección contiene elementos repetidos.')
  return out
}
export const identificador = (v: unknown) => id(typeof v === 'string' ? v : '')
export const huella = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex')
export function privacidad(v: string) {
  if (redactarDatosDirectos(v) !== v.trim())
    throw new BadRequestException(
      'Retira correos, teléfonos, claves y enlaces privados de los textos antes de enviarlos a IA.'
    )
  return v.trim()
}
export function crearEstudio(value: unknown) {
  const b = object(value)
  fields(b, ['nombre', 'interfaz', 'contexto', 'referencia', 'metodos', 'solicitud_id'])
  const metodos = lista(b.metodos, 9, (v) =>
    opcion(
      v,
      METODOS.map((m) => m.codigo),
      'métodos'
    )
  )
  if (!metodos.length) throw new BadRequestException('Selecciona al menos un método de evaluación.')
  const referencia = opcional(b.referencia, 'Referencia de la interfaz', 1000)
  if (referencia) {
    let u: URL
    try {
      u = new URL(referencia)
    } catch {
      throw new BadRequestException('La referencia debe ser una dirección https completa.')
    }
    if (u.protocol !== 'https:' || u.username || u.password)
      throw new BadRequestException('Usa una referencia https sin credenciales.')
  }
  return {
    nombre: text(b.nombre, 'Nombre de evaluación', 180),
    interfaz: text(b.interfaz, 'Interfaz evaluada', 180),
    contexto: text(b.contexto, 'Contexto de uso', 3000),
    referencia,
    metodos,
    solicitud_id: uuid(b.solicitud_id),
  }
}
export function fila(value: unknown) {
  const b = object(value)
  fields(b, [
    'version',
    'estado',
    'tarea_id',
    'evidencia',
    'observacion',
    'mejora',
    'criterio_aceptacion',
    'severidad',
    'captura_ids',
    'resultado_ids',
  ])
  const estado = opcion(b.estado, ESTADOS_MATRIZ, 'resultado de la revisión')
  const out = {
    version: version(b.version),
    estado,
    tarea_id: b.tarea_id == null || b.tarea_id === '' ? null : identificador(b.tarea_id),
    evidencia: opcional(b.evidencia, 'Evidencia o justificación', 2000),
    observacion: opcional(b.observacion, 'Observación', 2000),
    mejora: opcional(b.mejora, 'Mejora propuesta', 2000),
    criterio_aceptacion: opcional(b.criterio_aceptacion, 'Criterio de aceptación', 2000),
    severidad: entero(b.severidad, 'Severidad', 0, 4),
    captura_ids: lista(b.captura_ids ?? [], 3, uuid),
    resultado_ids: lista(b.resultado_ids ?? [], 20, identificador),
  }
  if (estado !== 'pendiente' && !out.evidencia)
    throw new BadRequestException('Describe la evidencia o el motivo que sustenta esta revisión.')
  if (
    estado === 'no_cumple' &&
    (!out.observacion || !out.mejora || !out.criterio_aceptacion || !out.severidad)
  )
    throw new BadRequestException(
      'Para registrar un problema, completa observación, mejora, criterio de aceptación y severidad de 1 a 4.'
    )
  if (estado !== 'no_cumple' && out.severidad !== 0)
    throw new BadRequestException('La severidad debe ser 0 cuando no se ha registrado un problema.')
  return out
}
export function cuestionario(value: unknown) {
  const b = object(value)
  fields(b, ['version', 'sus', 'seq'])
  const v = entero(b.version, 'Versión del cuestionario', 0, 2147483647)
  if (!Array.isArray(b.sus) || b.sus.length !== 10)
    throw new BadRequestException(
      'El cuestionario SUS contiene diez respuestas; deja en blanco las que todavía no se hayan recogido.'
    )
  const sus = b.sus.map((x) => (x === null ? null : entero(x, 'Respuesta SUS', 1, 5)))
  const seq = lista(b.seq, 100, (item) => {
    const x = object(item)
    fields(x, ['tarea_id', 'puntuacion'])
    return {
      tarea_id: identificador(x.tarea_id),
      puntuacion: entero(x.puntuacion, 'Facilidad SEQ', 1, 7),
    }
  })
  if (new Set(seq.map((x) => x.tarea_id)).size !== seq.length)
    throw new BadRequestException('Hay tareas repetidas en SEQ.')
  return { version: v, sus, seq }
}
export function validarImagen(
  file: { buffer?: Buffer; size?: number; mimetype?: string; originalname?: string } | undefined
) {
  if (
    !file?.buffer ||
    file.buffer.length < 24 ||
    file.buffer.length > 1048576 ||
    file.size !== file.buffer.length
  )
    throw new BadRequestException(
      'Selecciona una captura PNG o JPG de hasta 1 MiB. Puedes recortarla antes de subirla.'
    )
  const b = file.buffer
  const png =
    b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
    b.subarray(12, 16).toString() === 'IHDR' &&
    b.subarray(-8, -4).toString() === 'IEND'
  const jpg =
    b[0] === 255 &&
    b[1] === 216 &&
    b[2] === 255 &&
    b[b.length - 2] === 255 &&
    b[b.length - 1] === 217
  const mime = png ? 'image/png' : jpg ? 'image/jpeg' : null
  if (
    !mime ||
    (file.mimetype !== mime && !(mime === 'image/jpeg' && file.mimetype === 'image/jpg'))
  )
    throw new BadRequestException(
      'El contenido del archivo no coincide con una imagen PNG o JPG válida.'
    )
  if (
    png &&
    (b.readUInt32BE(16) > 6000 ||
      b.readUInt32BE(20) > 6000 ||
      !b.readUInt32BE(16) ||
      !b.readUInt32BE(20))
  )
    throw new BadRequestException('Utiliza una captura de hasta 6000 píxeles por lado.')
  return { buffer: b, mime, huella: createHash('sha256').update(b).digest('hex') }
}
