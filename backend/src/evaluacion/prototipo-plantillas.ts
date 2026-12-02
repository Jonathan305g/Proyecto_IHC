type Fila = { codigo: string; mejora?: string; observacion?: string; criterio_aceptacion?: string }
type Estudio = { interfaz?: string; contexto?: string; nombre?: string }
const field = (etiqueta: string, tipo = 'text', ayuda = '', opciones: string[] = [], requerido = false) => ({ etiqueta, tipo, ayuda, opciones, requerido })
const screen = (id: string, titulo: string, tipo: string, campos: any[], columnas: string[], filas: string[][], tarjetas: any[] = []) => ({
  id, titulo, tipo, descripcion: '', campos, columnas, filas, tarjetas,
  accion: tipo === 'detalle' ? 'Consultar diagnóstico' : tipo === 'formulario' ? 'Guardar registro' : 'Buscar',
  confirmacion: 'Consulta realizada en esta vista previa.',
})
export function construirPrototipoLocal(estudio: Estudio, filas: Fila[]) {
  const interfaz = String(estudio.interfaz || estudio.nombre || 'Mi aplicación').replace(/\s+/g, ' ').trim()
  const auto = /autosoluci|autotr[oó]nica|automotr|taller|veh[ií]culo/i.test(interfaz)
  const reserva = /reserva|sala/i.test(interfaz)
  const titulo = interfaz.split(':')[0].trim().slice(0, 100)
  const pantallas = auto ? [
    screen('clientes', 'Clientes', 'listado', [field('Buscar cliente', 'text', 'Busca por código, cliente o vehículo.')], ['Código', 'Cliente', 'Vehículo', 'Estado'], [
      ['CLI-001', 'Cliente de ejemplo 01', 'Vehículo 01', 'Activo'],
      ['CLI-002', 'Cliente de ejemplo 02', 'Vehículo 02', 'Activo'],
      ['CLI-003', 'Cliente de ejemplo 03', 'Vehículo 03', 'Activo'],
    ], [{ titulo: 'Clientes registrados', texto: '3' }, { titulo: 'Órdenes en proceso', texto: '2' }, { titulo: 'Citas de hoy', texto: '1' }]),
    screen('seguimiento', 'Seguimiento de servicios', 'seguimiento', [
      field('Buscar orden', 'text', 'Busca por orden o vehículo.'),
      field('Fase', 'select', '', ['Todas', 'Diagnóstico', 'Reparación', 'Entrega']),
      field('Estado', 'select', '', ['Todos', 'En proceso', 'Pendiente', 'Finalizada']),
    ], ['Orden', 'Vehículo', 'Fase', 'Estado'], [
      ['OT-001', 'Vehículo 01', 'Diagnóstico', 'En proceso'],
      ['OT-002', 'Vehículo 02', 'Reparación', 'Pendiente'],
    ], [{ titulo: 'Órdenes visibles', texto: '2' }]),
    { ...screen('diagnostico', 'Diagnóstico', 'detalle', [{ ...field('Orden de servicio', 'select', 'Selecciona una orden para consultar el diagnóstico y sus evidencias.', ['OT-001 · Vehículo 01', 'OT-002 · Vehículo 02'], true), valores: ['OT-001', 'OT-002'] }], ['Orden', 'Vehículo', 'Diagnóstico', 'Total'], [
      ['OT-001', 'Vehículo 01', 'Revisión de frenos', '$45,00'],
      ['OT-002', 'Vehículo 02', 'Revisión del sistema eléctrico', '$30,00'],
    ], [{ titulo: 'Orden seleccionada', texto: 'Sin orden seleccionada' }, { titulo: 'Total del diagnóstico', texto: 'No disponible' }]), accion: 'Consultar diagnóstico' },
  ] : reserva ? [
    screen('reservar', 'Reservar sala', 'formulario', [field('Sala', 'select', '', ['Sala A', 'Sala B'], true), field('Fecha', 'date', '', [], true), field('Hora', 'text', 'Formato 09:00', [], true)], [], []),
    screen('reservas', 'Mis reservas', 'listado', [field('Buscar reserva')], ['Reserva', 'Sala', 'Estado'], [['RES-001', 'Sala A', 'Confirmada']]),
  ] : [
    screen('registros', 'Registros', 'listado', [field('Buscar registro')], ['Código', 'Nombre', 'Estado'], [['REG-001', 'Registro de ejemplo', 'Activo']]),
    screen('nuevo', 'Nuevo registro', 'formulario', [field('Nombre', 'text', '', [], true), field('Descripción', 'textarea')], [], []),
  ]
  for (const p of pantallas) p.descripcion = p.tipo === 'detalle' ? 'Consulta de órdenes de servicio.' : p.tipo === 'formulario' ? 'Completa los campos para continuar.' : auto ? 'Consulta y gestión del taller.' : 'Consulta tus registros y aplica filtros.'
  return {
    marca: titulo, titulo, resumen: auto ? 'Administración del taller' : 'Gestión de registros', acento: 'azul', pantallas,
    // La plantilla no interpreta requisitos arbitrarios. Nunca certifica que los
    // haya implementado solo por copiar el texto de la mejora al documento.
    mejoras_aplicadas: [],
    mejoras_pendientes: filas.map((f) => ({ codigo: f.codigo, cambio: `Revisar e implementar lo que falte de este cambio; la plantilla local no garantiza su cobertura: ${String(f.mejora || f.observacion || 'Mejora revisada').replace(/\s+/g, ' ').trim()}`.slice(0, 500) })),
  }
}
