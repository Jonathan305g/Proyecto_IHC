import { BadRequestException, ConflictException, PayloadTooLargeException } from '@nestjs/common'
import { redactarDatosDirectos } from '../analisis-ia/contrato'
import { Block, markdown, pdf, ReportDocument } from '../reports/render'

const clean = (v: unknown) => redactarDatosDirectos(String(v ?? '')).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')

/** Exporta exclusivamente el compromiso y las tareas del sprint seleccionado. */
export async function exportarSprint(s: any, formato: string, version: string) {
  if (!['markdown', 'pdf'].includes(formato)) throw new BadRequestException('Selecciona Markdown o PDF.')
  if (!/^[1-9]\d*$/.test(version || '') || !Number.isSafeInteger(Number(version))) throw new BadRequestException('Indica la version del sprint que deseas exportar.')
  if (s.version !== Number(version)) throw new ConflictException('El sprint cambió. Actualiza el tablero antes de descargar.')
  const bloques: Block[] = []
  const titulo = (texto: string) => bloques.push({ tipo: 'titulo', texto })
  const texto = (texto: string) => bloques.push({ tipo: 'texto', texto })
  texto(`Plan #${s.plan_id} · Sprint #${s.id} · Versión ${s.version}\n${clean(s.nombre)}\nObjetivo: ${clean(s.objetivo)}\nFechas: ${s.fecha_inicio} / ${s.fecha_fin}\nEstado: ${s.estado}. Capacidad: ${s.capacidad} puntos.`)
  texto('Incluye las historias seleccionadas y sus tareas técnicas guardadas. La prioridad es la vigente en el Product Backlog al descargar (1 es la más alta). Las sugerencias de IA sin incorporar no forman parte del compromiso. Revisa los textos antes de compartirlos.')
  if (!s.historias.length) texto('No hay historias seleccionadas en este sprint.')
  for (const h of s.historias) {
    titulo(`Historia #${h.id}: ${clean(h.titulo)}`)
    texto(`${clean(h.descripcion)}\nCriterio de aceptación: ${clean(h.criterio_aceptacion) || 'Sin registrar'}\nPrioridad vigente: ${h.prioridad}. Puntos: ${h.puntos}. Estado: ${h.estado}. Responsable: ${clean(h.responsable) || 'Sin asignar'}.`)
    const tareas = s.tareas.filter((t: any) => t.historia_id === h.id)
    if (!tareas.length) texto('Sin tareas técnicas registradas para esta historia.')
    for (const t of tareas) texto(`Tarea #${t.id}: ${clean(t.titulo)}\nEstado: ${t.estado}. Responsable: ${clean(t.responsable)}.`)
  }
  const documento: ReportDocument = { titulo: 'Sprint Backlog', plan_id: s.plan_id, generado_en: new Date().toISOString(), bloques, avisos: [] }
  texto(`Generado: ${documento.generado_en}`)
  const md = markdown(documento)
  if (Buffer.byteLength(md) > 256 * 1024) throw new PayloadTooLargeException('El Sprint Backlog supera el límite de exportación de 256 KiB.')
  return { bytes: formato === 'pdf' ? await pdf(documento) : Buffer.from(md), type: formato === 'pdf' ? 'application/pdf' : 'text/markdown; charset=utf-8', filename: `sprint-backlog-${s.id}-v${s.version}.${formato === 'pdf' ? 'pdf' : 'md'}` }
}
