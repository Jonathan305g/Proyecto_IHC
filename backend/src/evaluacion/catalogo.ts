export interface Criterio {
  codigo: string
  metodo: string
  titulo: string
  pregunta: string
  evidencia: string
  comprobacion: 'visual' | 'interaccion' | 'medicion'
  fuente: string
}
export const METODOS = [
  {
    codigo: 'nielsen',
    nombre: 'Heurísticas de Nielsen',
    descripcion: 'Diez principios para inspeccionar problemas de usabilidad.',
    fuente: 'https://www.nngroup.com/articles/ten-usability-heuristics/',
  },
  {
    codigo: 'shneiderman',
    nombre: 'Reglas de Shneiderman',
    descripcion:
      'Ocho reglas para revisar la consistencia, el control y la respuesta de la interfaz.',
    fuente: 'https://www.cs.umd.edu/users/ben/goldenrules.html',
  },
  {
    codigo: 'norman',
    nombre: 'Principios de interacción de Norman',
    descripcion:
      'Guía de observación del modelo mental, las señales y la relación entre acciones y resultados.',
    fuente: 'Material de clase: Semana 1, Semana 4 y Semana 6',
  },
  {
    codigo: 'gestalt',
    nombre: 'Organización visual y Gestalt',
    descripcion: 'Agrupación y jerarquía de elementos visibles.',
    fuente: 'Material de clase: Semana 6, páginas 8–11',
  },
  {
    codigo: 'accesibilidad',
    nombre: 'Accesibilidad · selección WCAG 2.2',
    descripcion:
      'Doce comprobaciones de accesibilidad. El resultado expresa el alcance revisado, no una certificación integral.',
    fuente: 'https://www.w3.org/TR/WCAG22/',
  },
  {
    codigo: 'cognicion',
    nombre: 'Atención y carga cognitiva',
    descripcion: 'Atención, reconocimiento y esfuerzo de memoria.',
    fuente: 'Material de clase: Semana 6, páginas 3–7',
  },
  {
    codigo: 'metaforas',
    nombre: 'Metáforas y manipulación directa',
    descripcion: 'Correspondencia con el contexto y comportamiento esperado de los objetos.',
    fuente: 'Material de clase: Semana 4 y Creación de Metáforas',
  },
  {
    codigo: 'fitts',
    nombre: 'Objetivos y distancia · ley de Fitts',
    descripcion:
      'Registro de medidas y pruebas de selección de objetivos. Una imagen sola no mide el tiempo de movimiento.',
    fuente: 'Material de clase: Semana 2, página 8',
  },
  {
    codigo: 'iso9241',
    nombre: 'Eficacia, eficiencia y satisfacción',
    descripcion: 'Resultados de tareas y percepción de los participantes en su contexto de uso.',
    fuente: 'Material de clase: Semana 2, página 3 · ISO 9241-11',
  },
]
const groups: Record<string, [string, string, string, string, Criterio['comprobacion']][]> = {
  nielsen: [
    [
      'N01',
      'Estado comprensible',
      '¿Se comunica el estado actual de cada proceso?',
      'Captura de un estado y prueba de su actualización.',
      'interaccion',
    ],
    [
      'N02',
      'Lenguaje del usuario',
      '¿Las etiquetas usan conceptos conocidos por el público previsto?',
      'Etiquetas visibles y observaciones de comprensión.',
      'visual',
    ],
    [
      'N03',
      'Control y salida',
      '¿Se puede cancelar, volver y recuperar una acción?',
      'Recorrido de cancelación o reversión.',
      'interaccion',
    ],
    [
      'N04',
      'Consistencia',
      '¿Los mismos términos y controles conservan significado?',
      'Comparación de pantallas del mismo flujo.',
      'visual',
    ],
    [
      'N05',
      'Prevención de equivocaciones',
      '¿Se previenen los errores antes de confirmar?',
      'Prueba con datos incompletos o una acción de riesgo.',
      'interaccion',
    ],
    [
      'N06',
      'Reconocer opciones',
      '¿La información necesaria se ve sin tener que memorizarla?',
      'Opciones, etiquetas y contexto disponibles.',
      'visual',
    ],
    [
      'N07',
      'Esfuerzo y flexibilidad',
      '¿El flujo permite completar la tarea sin pasos innecesarios?',
      'Pasos y tiempos de ejecución.',
      'interaccion',
    ],
    [
      'N08',
      'Jerarquía y contenido relevante',
      '¿La pantalla destaca lo necesario para la tarea?',
      'Captura completa con la acción principal.',
      'visual',
    ],
    [
      'N09',
      'Recuperación de errores',
      '¿El mensaje permite reconocer y corregir el problema?',
      'Prueba de un error y su recuperación.',
      'interaccion',
    ],
    [
      'N10',
      'Ayuda contextual',
      '¿Hay indicaciones concretas donde se necesitan?',
      'Ayudas, ejemplos y etiquetas de campos.',
      'visual',
    ],
  ],
  shneiderman: [
    [
      'S01',
      'Consistencia de las acciones',
      '¿Los controles y secuencias siguen el mismo patrón?',
      'Pantallas y secuencias comparables.',
      'visual',
    ],
    [
      'S02',
      'Diversidad de usuarios',
      '¿Hay alternativas adecuadas para distintas necesidades?',
      'Prueba con teclado, zoom o asistencia.',
      'interaccion',
    ],
    [
      'S03',
      'Respuesta informativa',
      '¿Cada acción recibe una respuesta comprensible?',
      'Registro antes y después de una acción.',
      'interaccion',
    ],
    [
      'S04',
      'Cierre de las secuencias',
      '¿Se reconoce cuándo una tarea ha terminado?',
      'Confirmación al completar el flujo.',
      'interaccion',
    ],
    [
      'S05',
      'Evitar errores',
      '¿La validación ayuda a evitar entradas equivocadas?',
      'Prueba de validaciones.',
      'interaccion',
    ],
    [
      'S06',
      'Acciones reversibles',
      '¿Se puede deshacer o corregir una decisión?',
      'Prueba de deshacer o volver.',
      'interaccion',
    ],
    [
      'S07',
      'Control de la persona',
      '¿El sistema conserva la decisión y el ritmo del usuario?',
      'Recorrido sin cambios inesperados.',
      'interaccion',
    ],
    [
      'S08',
      'Memoria de corto plazo',
      '¿Se conserva visible el contexto necesario?',
      'Captura de instrucciones y datos de referencia.',
      'visual',
    ],
  ],
  norman: [
    [
      'D01',
      'Señales de acción',
      '¿Se distingue qué elementos pueden utilizarse?',
      'Botones, enlaces y campos identificables.',
      'visual',
    ],
    [
      'D02',
      'Respuesta a la acción',
      '¿El efecto de una acción resulta perceptible?',
      'Prueba de una interacción.',
      'interaccion',
    ],
    [
      'D03',
      'Restricciones comprensibles',
      '¿Se explican los límites antes de cometer un error?',
      'Límites visibles y prueba del caso restringido.',
      'interaccion',
    ],
    [
      'D04',
      'Relación control y efecto',
      '¿La ubicación y el nombre permiten anticipar el resultado?',
      'Controles y objetos a los que afectan.',
      'visual',
    ],
    [
      'D05',
      'Modelo conceptual',
      '¿La organización coincide con la forma de entender la tarea?',
      'Contexto de uso y observación de comprensión.',
      'interaccion',
    ],
    [
      'D06',
      'Acciones descubribles',
      '¿Se perciben las opciones disponibles?',
      'Pantalla completa y controles visibles.',
      'visual',
    ],
    [
      'D07',
      'Expectativas consistentes',
      '¿Objetos equivalentes se comportan de manera equivalente?',
      'Prueba comparada de controles.',
      'interaccion',
    ],
  ],
  gestalt: [
    [
      'G01',
      'Proximidad',
      '¿Los elementos relacionados aparecen juntos?',
      'Captura de grupos de campos o acciones.',
      'visual',
    ],
    [
      'G02',
      'Semejanza',
      '¿La apariencia común representa funciones relacionadas?',
      'Comparación de colores, formas y tipos.',
      'visual',
    ],
    [
      'G03',
      'Figura y fondo',
      '¿Se diferencia el contenido activo de su contexto?',
      'Pantalla, panel o diálogo completo.',
      'visual',
    ],
    [
      'G04',
      'Continuidad',
      '¿La alineación facilita seguir el recorrido visual?',
      'Secuencia de lectura y alineaciones.',
      'visual',
    ],
    [
      'G05',
      'Cierre',
      '¿Los límites y formas se interpretan sin ambigüedad?',
      'Contenedores y señales de contenido adicional.',
      'visual',
    ],
    [
      'G06',
      'Región común',
      '¿Los límites visuales agrupan contenido relacionado?',
      'Tarjetas, paneles y encabezados.',
      'visual',
    ],
    [
      'G07',
      'Destino común',
      '¿Los objetos que cambian juntos expresan una relación?',
      'Registro de cambios o movimiento.',
      'interaccion',
    ],
  ],
  accesibilidad: [
    [
      'A01',
      'Alternativas textuales · 1.1.1',
      '¿Las imágenes informativas tienen una alternativa adecuada?',
      'Inspección del DOM y lector de pantalla.',
      'interaccion',
    ],
    [
      'A02',
      'Relaciones y estructura · 1.3.1',
      '¿Se mantienen encabezados, etiquetas y agrupaciones semánticas?',
      'Inspección semántica y lector de pantalla.',
      'interaccion',
    ],
    [
      'A03',
      'Información sin depender del color · 1.4.1',
      '¿Se añade texto o forma a las señales de color?',
      'Estados y mensajes visibles.',
      'visual',
    ],
    [
      'A04',
      'Contraste de texto · 1.4.3',
      '¿El contraste medido cumple el umbral aplicable?',
      'Colores medidos: 4.5:1 normal o 3:1 texto grande.',
      'medicion',
    ],
    [
      'A05',
      'Redistribución · 1.4.10',
      '¿El contenido sigue siendo utilizable a 320 píxeles CSS?',
      'Prueba con ventana estrecha y zoom.',
      'interaccion',
    ],
    [
      'A06',
      'Contraste de componentes · 1.4.11',
      '¿Se distinguen los componentes y sus estados?',
      'Medición de contraste de componentes relevantes.',
      'medicion',
    ],
    [
      'A07',
      'Acceso por teclado · 2.1.1',
      '¿Se completan las acciones sin ratón?',
      'Recorrido con Tab, Enter, Espacio y flechas.',
      'interaccion',
    ],
    [
      'A08',
      'Orden del foco · 2.4.3',
      '¿El foco sigue un orden coherente?',
      'Secuencia de navegación por teclado.',
      'interaccion',
    ],
    [
      'A09',
      'Foco visible · 2.4.7',
      '¿Se ve qué control tiene el foco?',
      'Prueba por teclado en cada control.',
      'interaccion',
    ],
    [
      'A10',
      'Identificación de errores · 3.3.1',
      '¿El error y el campo afectado se identifican en texto?',
      'Prueba de envío inválido.',
      'interaccion',
    ],
    [
      'A11',
      'Instrucciones y etiquetas · 3.3.2',
      '¿Cada campo explica qué dato se espera?',
      'Etiquetas, ejemplos e instrucciones visibles.',
      'visual',
    ],
    [
      'A12',
      'Nombre, función y valor · 4.1.2',
      '¿Los controles exponen su nombre y estado a las ayudas técnicas?',
      'Inspección semántica y lector de pantalla.',
      'interaccion',
    ],
  ],
  cognicion: [
    [
      'C01',
      'Atención a lo relevante',
      '¿La acción necesaria destaca frente a distracciones?',
      'Jerarquía y énfasis de la pantalla.',
      'visual',
    ],
    [
      'C02',
      'Reconocimiento y memoria',
      '¿Se presentan opciones y referencias en el momento de decidir?',
      'Etiquetas, selección y contexto conservado.',
      'visual',
    ],
    [
      'C03',
      'Carga de información',
      '¿Los datos se agrupan en pasos y bloques manejables?',
      'Cantidad, agrupación e instrucciones visibles.',
      'visual',
    ],
  ],
  metaforas: [
    [
      'M01',
      'Correspondencia con el contexto',
      '¿Iconos y nombres representan conceptos conocidos por los usuarios?',
      'Captura y explicación del contexto del público.',
      'visual',
    ],
    [
      'M02',
      'Manipulación directa',
      '¿La acción sobre un objeto ofrece un efecto coherente?',
      'Prueba de selección, movimiento o edición.',
      'interaccion',
    ],
    [
      'M03',
      'Coherencia cultural',
      '¿La metáfora se comprende en el contexto del público?',
      'Observación con usuarios y su interpretación.',
      'interaccion',
    ],
  ],
  fitts: [
    [
      'F01',
      'Tamaño del objetivo',
      '¿El objetivo se selecciona con precisión y sin errores?',
      'Ancho medido, dispositivo, intentos y errores.',
      'medicion',
    ],
    [
      'F02',
      'Distancia y movimiento',
      '¿La distancia al objetivo aumenta el esfuerzo medido?',
      'Distancia, ancho y tiempo de movimiento; ID=log2(D/W+1).',
      'medicion',
    ],
  ],
  iso9241: [
    [
      'I01',
      'Eficacia de las tareas',
      '¿Las personas completan las tareas en el contexto previsto?',
      'Resultados y criterios de éxito por tarea.',
      'medicion',
    ],
    [
      'I02',
      'Eficiencia del recorrido',
      '¿Qué tiempo y errores requiere conseguir el objetivo?',
      'Tiempos y errores, separados por resultado.',
      'medicion',
    ],
    [
      'I03',
      'Satisfacción percibida',
      '¿Qué facilidad y usabilidad perciben quienes realizaron las tareas?',
      'Respuestas SUS al final y SEQ tras cada tarea.',
      'medicion',
    ],
  ],
}
export const CRITERIOS: Criterio[] = Object.entries(groups).flatMap(([metodo, rows]) =>
  rows.map(([codigo, titulo, pregunta, evidencia, comprobacion]) => ({
    codigo,
    metodo,
    titulo,
    pregunta,
    evidencia,
    comprobacion,
    fuente: METODOS.find((m) => m.codigo === metodo)!.fuente,
  }))
)
export const SUS_PREGUNTAS = [
  'Creo que me gustaría utilizar este sistema con frecuencia.',
  'El sistema me pareció innecesariamente complejo.',
  'Considero que el sistema fue fácil de utilizar.',
  'Creo que necesitaría ayuda de una persona con conocimientos técnicos para utilizar este sistema.',
  'Las funciones del sistema me parecieron bien integradas.',
  'Me pareció que había demasiadas inconsistencias en el sistema.',
  'Imagino que la mayoría de las personas aprendería a utilizar este sistema rápidamente.',
  'El sistema me pareció complicado de manejar.',
  'Me sentí con confianza al utilizar el sistema.',
  'Necesité aprender muchas cosas antes de poder utilizar el sistema.',
]
export function puntuacionSUS(respuestas: (number | null)[]): number | null {
  if (respuestas.length !== 10 || respuestas.some((x) => x === null)) return null
  return respuestas.reduce<number>((n, x, i) => n + (i % 2 ? 5 - x! : x! - 1), 0) * 2.5
}
export const ESTADOS_MATRIZ = [
  'pendiente',
  'cumple',
  'no_cumple',
  'no_aplica',
  'no_verificable',
] as const
