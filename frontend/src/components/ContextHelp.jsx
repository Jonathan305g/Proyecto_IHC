import { useLocation, Link } from 'react-router'
const guides = [
  [
    /^\/planes\/nuevo$/,
    'Antes de guardar el plan',
    [
      [
        'Interfaz y contexto',
        'Indica el producto, la pantalla, el perfil de participantes y el dispositivo de uso.',
      ],
      [
        'Consigna neutral',
        'Plantea una necesidad sin decir dónde pulsar: “Encuentra una sala disponible para mañana”.',
      ],
      [
        'Resultado esperado y criterio de éxito',
        'Describe el estado final y cómo comprobarlo: sala, fecha y hora correctas.',
      ],
      [
        'Métrica de evaluación',
        'Elige qué observarás. Las respuestas SUS y SEQ se registran en Cuestionarios después de las tareas.',
      ],
    ],
  ],
  [
    /^\/sesiones/,
    'Cómo registrar una sesión',
    [
      ['Código anónimo', 'Utiliza un código como P-01; evita nombres o correos.'],
      ['Consentimiento', 'Confirma el consentimiento obtenido antes de iniciar el recorrido.'],
      [
        'Resultado y observación',
        'Distingue éxito sin ayuda, con ayuda y no completado. Describe lo que viste y cuenta los errores.',
      ],
      [
        'Después de cada tarea',
        'Recoge SEQ y guarda el avance. Al cerrar la sesión puedes recoger SUS.',
      ],
    ],
  ],
  [
    /^\/backlog/,
    'Qué completar en una historia',
    [
      ['Título y descripción', 'Nombra la mejora y explica quién la necesita y para qué.'],
      ['Criterio de aceptación', 'Describe cómo verificarás que el cambio funciona.'],
      ['Puntos', 'Estimación relativa del esfuerzo. Vacío significa que aún falta estimar.'],
      ['Prioridad', '1 es la más alta y 5 la más baja.'],
    ],
  ],
  [
    /^\/sprints/,
    'Qué necesitas para planificar y cerrar',
    [
      ['Objetivo', 'El resultado que se quiere lograr con las mejoras elegidas.'],
      ['Capacidad', 'Máximo de puntos que el equipo puede asumir en el período.'],
      ['Responsables', 'Agrega un alias de trabajo y asígnalo a cada historia y tarea.'],
      [
        'Review y acuerdos',
        'Registra lo entregado, lo pendiente y una acción de mejora con responsable y fecha.',
      ],
    ],
  ],
  [
    /^\/comparacion/,
    'Cómo elegir evaluaciones comparables',
    [
      ['Evaluaciones A y B', 'Elige la versión inicial y la que comprobarás después.'],
      [
        'Tareas equivalentes',
        'Relaciona tareas que persiguen el mismo objetivo y criterio de éxito.',
      ],
      ['Variación', 'Se calcula B menos A. Un aumento de tasa se expresa en puntos porcentuales.'],
      ['Ausencia de datos', 'Una media sin registros se muestra como “Sin datos”.'],
    ],
  ],
  [
    /^\/informes/,
    'Cómo definir el alcance del informe',
    [
      ['Plan', 'Selecciona la evaluación cuyos resultados compartirás.'],
      [
        'Período opcional',
        'Se filtra por fecha de cierre de las sesiones. “Hasta” excluye la hora indicada.',
      ],
      [
        'Secciones',
        'Elige resultados, hallazgos e historias aprobadas; agrega la comparación desde su pantalla.',
      ],
      ['Descarga', 'Prepara la vista previa y luego descarga PDF o Markdown.'],
    ],
  ],
]
export default function ContextHelp() {
  const { pathname } = useLocation(),
    g = guides.find(([re]) => re.test(pathname))
  if (!g) return null
  return (
    <details className="context-guide">
      <summary>{g[1]}</summary>
      <dl>
        {g[2].map(([name, description]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <Link to="/ayuda">Ver el recorrido completo y ejemplos</Link>
    </details>
  )
}
