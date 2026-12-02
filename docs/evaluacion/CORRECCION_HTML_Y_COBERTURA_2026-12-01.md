# Interfaz HTML y cobertura del recorrido automotriz

> Actualización: este archivo conserva el antecedente de la primera corrección. Consulte [CORRECCIONES_HTML_SPRINTS_ENTREGA.md](CORRECCIONES_HTML_SPRINTS_ENTREGA.md) para las correcciones posteriores, la guía del primer sprint y las pruebas de navegador ejecutadas.

Fecha: 1 de diciembre de 2026. Rama: `fix/propuesta-html-funcional-y-cobertura`, basada en `develop` (`1b37271d86a9d1c5155114759acff94ae4b9f879`).

## Problema y comportamiento corregido

La generación local anterior copiaba las recomendaciones, el contexto del estudio y una matriz de verificación dentro de las pantallas. El archivo descargado parecía un instructivo. Se reemplazó por pantallas del producto: clientes, seguimiento y diagnóstico para AutoSolución; formularios de reserva para el dominio de salas; listado y alta de registros como alternativa general.

El HTML automotriz incorpora navegación lateral, datos de ejemplo, búsqueda, filtros combinados, contador de coincidencias independiente del total, limpieza de filtros, estados vacíos y selección de orden. El diagnóstico mantiene el total como no disponible hasta seleccionar una orden. Los criterios de mejora quedan en un apartado desplegable, separado de la operación del producto. No se copian al producto los tiempos, las respuestas de cuestionarios ni el contexto de evaluación.

El mismo renderizador produce la vista previa y el archivo descargado. Conserva la validación de datos, el escape de textos, el script fijo y la política CSP. Las versiones antiguas conservan su especificación; la pantalla avisa cuando se selecciona la plantilla anterior de revisión y permite generar una versión nueva.

## Generar y descargar son acciones distintas

- **Generar nueva interfaz con Gemini:** solicita y guarda una versión nueva. Requiere revisión de privacidad.
- **Crear nueva interfaz local:** utiliza plantillas y datos de ejemplo sin enviar datos a Gemini. El origen queda identificado como `local-ihc`.
- **Descargar HTML de esta versión:** descarga la versión ya seleccionada. Una descarga correcta no demuestra que la última solicitud a Gemini haya terminado correctamente.

La pantalla identifica origen, fecha y versión fuente. Si una nueva generación falla, comunica que la vista previa y la descarga siguientes pertenecen a una versión anterior.

## Respuesta inválida de Gemini

El aviso anterior se originaba al rechazar la estructura mediante Ajv. No se conservó la respuesta fallida original y no se puede atribuir aquel incidente a un campo concreto.

Las restricciones locales que se omiten del esquema remoto ahora se transmiten como descripciones de campo. La ayuda puede estar vacía cuando no es necesaria; los restantes límites se conservan. Las solicitudes nuevas declaran la marca y el tipo de pantalla. El prompt exige pantallas operativas del producto y excluye instructivos, métricas y recomendaciones en el texto de la aplicación.

Ante una respuesta completa pero incompatible con el esquema, se permite una reparación de formato como máximo, dentro del plazo del trabajo y sin volver a enviar las imágenes. Una segunda respuesta inválida no se guarda. Se conserva el contrato de error HTTP y se incorporan detalles limitados a campo y regla, sin devolver valores generados, credenciales ni contexto privado. Los errores de cuota, acceso o disponibilidad no se reintentan por este mecanismo.

Referencia técnica: [salidas estructuradas de Gemini](https://ai.google.dev/gemini-api/docs/structured-output). La documentación indica que los límites de longitud de cadenas no se garantizan en la decodificación y requieren validación en la aplicación.

## Cobertura del sistema y datos pendientes

Esta tabla distingue las capturas aportadas por el usuario y los registros de la ejecución anterior de las pruebas técnicas locales. El control de computadora no pudo reconectarse en esta corrección; no se declara una nueva comprobación visual de la aplicación activa.

| Sección | Evidencia disponible | Estado del recorrido en el aplicativo activo |
|---|---|---|
| Planes | Plan #1 y tres tareas en las capturas | Utilizado |
| Sesiones | IA-G6-001 cerrada, tres resultados | Utilizado |
| Resultados | 66,67 % sin ayuda, 33,33 % no completado; cobertura 100 % de tareas | Utilizado; filtros requieren verificación visual posterior |
| Evaluar una interfaz | Evaluación #1, versión 17, 7/39 criterios comprobados | Parcial: 32 por revisar o comprobar; no equivale a certificación de accesibilidad |
| Propuesta visual | Una propuesta local guardada y descarga disponible en las capturas | Código corregido en esta rama; pendiente generar y guardar la nueva interfaz en la aplicación activa |
| SUS y SEQ | Capturas muestran SUS 65/100 y tres SEQ, media 3,67/7 | Registros existentes; su procedencia humana no se verificó ni se alteraron respuestas |
| Revisión de IA | Tres hallazgos revisados de las observaciones anteriores | Utilizado |
| Backlog | Tres historias priorizadas, sin estimar | Utilizado; estimación pendiente antes de planificar el sprint |
| Sprints del producto | Captura muestra ausencia de responsables y sprints | Pendiente registrar la planificación preparada; no se insertaron compromisos ni entregas ficticias |
| Comparar evaluaciones | Solo se dispone del recorrido inicial | Pendiente de una evaluación posterior comparable; no se inventaron resultados finales |
| Exportar informe | Informe nativo de resultados y matriz exportados en el recorrido anterior | Utilizado; exportaciones del Sprint Backlog pendientes de registrar un sprint |
| Guía de uso | Ruta y contenido existentes | Pendiente de nueva revisión visual |

La planificación concreta se encuentra en [PLAN_MEJORAS_AUTOSOLUCION.json](PLAN_MEJORAS_AUTOSOLUCION.json): 2 a 8 de diciembre de 2026, capacidad propuesta de 8 puntos, tres historias y seis tareas pendientes. No es un sprint ya registrado en la base compartida. Las estimaciones y el responsable se proponen para revisión del equipo.

## Validación técnica

- Backend compilado mediante TypeScript. Suite completa: **249 pruebas aprobadas**, sin fallos ni omisiones.
- Frontend: **44 pruebas unitarias aprobadas** y compilación Vite satisfactoria. Se mantiene el aviso de tamaño del paquete principal existente.
- Pruebas nuevas de HTTP y SQL comprueban reparación de formato, conservación de propuestas, ausencia de duplicados y descarga de versiones anteriores después de un fallo.
- El controlador del HTML descargado se ejecutó en un adaptador DOM de prueba: búsqueda sin coincidencias, recuperación al limpiar, combinación de filtros, selección y deselección de órdenes, total no disponible y navegación entre pantallas y pestañas.
- Se actualizaron los selectores de los recorridos de navegador existentes. Esos recorridos no se ejecutaron aquí; las pruebas DOM no sustituyen la inspección visual en Chrome.
- La generación real de Gemini y las operaciones contra la base compartida siguen pendientes. Los ensayos usan servicios externos controlados y bases de prueba desechables.

Para regenerar el ejemplo reproducible con el código de esta rama:

```powershell
cd backend
npm run build
node scripts/export-example-proposal.cjs
```

Archivo: [Autosolucion_Interfaz_Mejorada.html](ejemplos/Autosolucion_Interfaz_Mejorada.html).

## Publicación y siguientes verificaciones

La integración conectada de GitHub permitió consultar el repositorio y `develop`, pero rechazó crear la rama remota con HTTP 403, `Resource not accessible by integration`. Git por terminal tampoco pudo resolver `github.com`. Las herramientas de control y apertura de ventanas devolvieron un fallo del canal nativo. Por estas limitaciones no se afirma que los cambios estén subidos, desplegados ni probados visualmente en la PC.

Después de recuperar esas conexiones: publicar la rama y abrir PR contra `develop`; ejecutar la versión corregida; generar una propuesta local nueva y probar vista previa y descarga; revisar una llamada real de Gemini; registrar responsable, estimaciones, sprint y tareas; exportar Sprint Backlog. El cierre de sprint, las respuestas humanas y la comparación final requieren sus datos y actividades correspondientes.
