# Arquitectura y contratos de evaluación

## Módulos

| Ruta | Propósito |
|---|---|
| `backend/src/evaluacion/catalogo.ts` | Catálogo de 55 criterios, referencias, instrumentos y fórmula SUS. |
| `backend/src/evaluacion/validacion.ts` | Validación estricta de entradas, imágenes, versiones y privacidad. |
| `backend/src/evaluacion/ia.ts` | Transporte multimodal de Gemini, salida estructurada y límites. |
| `backend/src/evaluacion/prototipo.ts` | Validación de especificación y construcción del HTML interactivo. |
| `backend/src/evaluacion/evaluacion.service.ts` | Persistencia, revisión, cuestionarios, diario de IA, historias y exportación. |
| `frontend/src/pages/EvaluationDetailPage.jsx` | Recorrido de cinco pasos y control de guardado. |
| `frontend/src/components/evaluation/` | Capturas, matriz, revisión y propuesta visual. |
| `frontend/src/pages/InstrumentsPage.jsx` | Registro por sesión de SUS y SEQ. |
| `frontend/src/components/FormField.jsx` | Etiquetas asociadas, obligatoriedad, ayudas y ejemplos. |
| `frontend/src/components/ContextHelp.jsx` | Ayuda contextual en los formularios anteriores. |

```mermaid
flowchart TD
    A[Interfaz y tareas] --> B[Matriz con evidencias]
    B --> C[Revisión humana]
    C --> D[Backlog y sprints]
    C --> E[Propuesta HTML]
    E --> A
```

## Persistencia

Se añaden `evaluacion_estudios`, `evaluacion_capturas`, `evaluacion_filas`, `evaluacion_cuestionarios`, `evaluacion_ejecuciones` y `evaluacion_prototipos`. Se mantienen las tablas y rutas anteriores.

Las claves compuestas protegen la pertenencia al plan. Los índices cubren las claves foráneas. Las seis tablas tienen RLS habilitado y no conceden acceso directo a roles públicos del cliente; el acceso pasa por AuthGuard y la API del servidor.

Las capturas son binarias de hasta 1 MiB, con firma de tipo y huella SHA-256. La API limita a tres por evaluación. Los registros y los archivos de la aplicación anterior conservan su mecanismo de Storage existente.

## Rutas principales autenticadas

Todas las rutas llevan el prefijo `/api`.

| Método | Ruta | Uso |
|---|---|---|
| GET | `/metodos-evaluacion` | Catálogo e instrumentos. |
| GET / POST | `/planes/:p/evaluaciones` | Listar o crear idempotentemente. |
| GET / PUT | `/planes/:p/evaluaciones/:e` | Detalle o edición de metadatos. |
| POST | `/planes/:p/evaluaciones/:e/capturas` | Multipart: archivo, título y versión. |
| GET / DELETE | `/planes/:p/evaluaciones/:e/capturas/:c` | Recuperar o retirar evidencia no vinculada. |
| PUT | `/planes/:p/evaluaciones/:e/filas/:f` | Guardar revisión humana. |
| POST | `/planes/:p/evaluaciones/:e/criterios` | Añadir criterio de clase. |
| POST | `/planes/:p/evaluaciones/:e/filas/:f/historia` | Crear una historia con origen persistente. |
| POST | `/planes/:p/evaluaciones/:e/analizar` | Análisis visual de hasta diez criterios. |
| POST | `/planes/:p/evaluaciones/:e/prototipos` | Generar desde problemas revisados. |
| GET | `/planes/:p/evaluaciones/:e/prototipos/:id` | Especificación, origen y HTML. |
| GET | `/planes/:p/evaluaciones/:e/prototipos/:id/html` | Descargar propuesta. |
| GET | `/planes/:p/evaluaciones/:e/prototipos/:id/json` | Descargar especificación y referencias. |
| GET | `/planes/:p/evaluaciones/:e/exportar/:formato` | PDF, Markdown o CSV. |
| GET | `/planes/:p/cuestionarios` | Respuestas elegibles y resumen por plan. |
| PUT | `/planes/:p/cuestionarios/:sesion` | Guardar SUS y SEQ con versión. |

## Revisión y cálculos

- Las propuestas visuales de IA se almacenan aparte de los campos revisados.
- Los criterios de interacción o medición solo admiten `no_verificable` como conclusión de IA a partir de capturas.
- Crear una historia requiere un problema revisado, mejora y criterio de aceptación. Las repeticiones recuperan la historia existente.
- SUS: sumar `respuesta - 1` en ítems impares y `5 - respuesta` en pares; multiplicar la suma por 2.5. Con una respuesta ausente, la puntuación es nula.
- SEQ: respuestas enteras de 1 a 7, vinculadas a tareas que ya tienen resultado. Se informa media y número de respuestas.
- Los resúmenes de cuestionarios utilizan sesiones cerradas, con consentimiento, del plan consultado.
- Matriz: cobertura = comprobados / aplicables; cumplimiento = cumple / (cumple + no cumple). Un denominador vacío produce ausencia de datos.

## Transporte y prototipo

Se conserva Gemini exclusivamente en el servidor. Se envían imágenes `inlineData`, instrucciones y datos en partes separadas. La salida se valida en el servidor con un esquema estricto. El modelo nunca proporciona JavaScript ejecutable al producto.

La especificación contiene pantallas, tarjetas, tablas, campos y mejoras referenciadas. El servidor escapa los textos y añade un único script fijo para navegación, validación y confirmación local. La vista previa usa un iframe sin permiso de mismo origen, con scripts y formularios locales. El HTML incluye CSP: red denegada por defecto, destino de formularios denegado y script autorizado mediante su hash.

Cada solicitud reserva la evaluación por un plazo máximo. Las mutaciones concurrentes se rechazan durante el trabajo; las respuestas vencidas no sobrescriben la revisión actual. El diario diferencia en curso, completado y fallido. Una solicitud completada con el mismo identificador devuelve su resultado previo; no se reenvía automáticamente por pérdida de conexión.

## Fuentes

- Material de clase suministrado: Introducción HCI; Semana 1; Semana 2, páginas 3, 5–13; Semana 3, páginas 3–12; Semana 4; Semana 6; Creación de Metáforas.
- Nielsen Norman Group: https://www.nngroup.com/articles/ten-usability-heuristics/
- Ben Shneiderman, University of Maryland: https://www.cs.umd.edu/users/ben/goldenrules.html
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/
- University of Washington, cuestionario y cálculo SUS: https://courses.cs.washington.edu/courses/cse340/22wi/slides/wk10/sus-testing.html
- MeasuringU, SEQ: https://measuringu.com/how-the-seq-correlates-with-other-task-metrics/
- Google, entradas de imagen: https://ai.google.dev/gemini-api/docs/image-understanding
- Google, salida estructurada: https://ai.google.dev/gemini-api/docs/structured-output

Los criterios del catálogo son preguntas de trabajo redactadas para la aplicación. Las comprobaciones seleccionadas no sustituyen la aplicación completa de una norma ni la validación del contexto con participantes.
