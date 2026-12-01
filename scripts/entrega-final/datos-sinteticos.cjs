const { warning } = require('./common.cjs')
const tareas = [
 { codigo: 'AT-01', titulo: 'Ajustar apariencia', consigna: 'Necesitas leer la pantalla en un ambiente oscuro. Ajusta su apariencia y después recupera la presentación inicial.', criterio: 'Cambia a modo oscuro, identifica el estado y restaura modo claro.' },
 { codigo: 'AT-02', titulo: 'Comprobar visibilidad del dato de acceso', consigna: 'Antes de continuar, necesitas revisar visualmente el dato de acceso oculto y después volver a protegerlo. Encuentra cómo hacerlo sin enviar el formulario.', criterio: 'El campo alterna password/text y vuelve a password sin enviar datos.' },
 { codigo: 'AT-03', titulo: 'Reconocer información de acceso requerida', consigna: 'Aún no tienes los datos de acceso. Intenta continuar e identifica qué información debes completar.', criterio: 'El formulario no envía datos vacíos y comunica qué campo obligatorio falta.' },
]
const perfiles = [
 { codigo: 'SIM-P01', perfil: 'Principiante ficticio; poca familiaridad con controles de iconos', aviso: warning },
 { codigo: 'SIM-P02', perfil: 'Experiencia intermedia ficticia; usa formularios ocasionalmente', aviso: warning },
 { codigo: 'SIM-P03', perfil: 'Experimentado ficticio; conoce formularios y navegación por teclado', aviso: warning },
]
const inicial = [
 { tiempos: [28,95,75], errores: [1,3,2], resultados: ['sin_ayuda','no_completado','con_ayuda'], seq: [4,2,3], sus: [3,4,3,4,3,4,3,4,3,4] },
 { tiempos: [18,52,34], errores: [0,1,1], resultados: ['sin_ayuda','con_ayuda','sin_ayuda'], seq: [6,4,5], sus: [4,3,4,3,4,3,4,3,4,3] },
 { tiempos: [10,19,22], errores: [0,0,0], resultados: ['sin_ayuda','sin_ayuda','sin_ayuda'], seq: [7,6,6], sus: [4,2,4,2,4,2,4,2,4,2] },
]
const posterior = [
 { tiempos: [16,35,26], errores: [0,1,0], resultados: ['sin_ayuda','sin_ayuda','sin_ayuda'], seq: [6,5,6], sus: [4,2,4,2,4,2,4,2,4,2] },
 { tiempos: [12,20,18], errores: [0,0,0], resultados: ['sin_ayuda','sin_ayuda','sin_ayuda'], seq: [7,6,6], sus: [5,2,4,1,4,2,5,1,4,2] },
 { tiempos: [8,14,12], errores: [0,0,0], resultados: ['sin_ayuda','sin_ayuda','sin_ayuda'], seq: [7,7,7], sus: [5,1,5,1,5,1,5,1,5,1] },
]
const sus = responses => responses.reduce((sum, value, i) => sum + (i % 2 === 0 ? value - 1 : 5 - value), 0) * 2.5
const escenarios = [inicial, posterior].map((rows, index) => ({
 aviso: warning, fase: index ? 'posterior' : 'inicial',
 construccion: 'Valores elegidos de forma determinista para demostrar cálculos y estados. No proceden de cronometraje humano ni predicción de resultados.',
 sesiones: rows.map((row, i) => ({ aviso: warning, participante: perfiles[i].codigo, perfil: perfiles[i].perfil, consentimiento: 'Bandera técnica simulada; no hay consentimiento humano ni documento firmado.',
  sus_respuestas: row.sus, sus_puntuacion: sus(row.sus), resultados: tareas.map((task, j) => ({ aviso: warning, tarea_codigo: task.codigo, resultado: row.resultados[j], tiempo_humano_hipotetico_segundos: row.tiempos[j], errores_simulados: row.errores[j], seq_sintetico: row.seq[j], observacion: `${warning} Observación ficticia de ${perfiles[i].codigo}: ${row.resultados[j] === 'no_completado' ? 'no identifica el control en el escenario propuesto' : row.errores[j] ? 'necesita revisar la etiqueta y corregir un intento en el escenario propuesto' : 'completa la tarea en el escenario propuesto'}.` })) })),
}))
module.exports = { warning, tareas, perfiles, escenarios, sus }
