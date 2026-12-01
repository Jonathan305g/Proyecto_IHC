# API NestJS

Consulta [README principal](../README.md), [BD](../database/README.md) y [activación previa al Sprint 3](../docs/PREPARACION_SPRINT_3.md).

## Ejecución

Node.js >= 22.12. Desde `backend`: `npm ci`, copia `.env.example` a `.env`, configura PostgreSQL, Auth y Storage, aplica las migraciones y ejecuta `npm run dev`. Producción: `npm run build` y `node --env-file=.env dist/main.js` (o inyecta las variables desde el proveedor).

TLS PostgreSQL exige certificados válidos cuando `DATABASE_SSL=true`. `DATABASE_CA_CERT` permite una CA PEM con saltos `\n`. Ninguna clave secreta debe enviarse a React.

## Contrato HTTP

Prefijo `/api`. **Todas las rutas requieren `Authorization: Bearer <access_token>`**, verificado con Supabase Auth y correo confirmado incluido en `AUTH_ALLOWED_EMAILS`. Es una aplicación compartida por un equipo; todos los miembros autorizados acceden al mismo conjunto de planes.

| Método | Ruta | Operación |
|---|---|---|
| GET / POST | `/planes` | Listar / crear plan y tareas en transacción |
| GET / PATCH | `/planes/:id` | Consultar / actualizar plan |
| GET | `/planes/:id/indicadores` | Reporte S3-01 completo: general y por tarea |
| GET | `/planes/:id/indicadores/general` | Indicadores generales y metadatos del filtro |
| GET | `/planes/:id/indicadores/tareas` | Indicadores por tarea y metadatos del filtro |
| POST | `/planes/:id/tareas` | Agregar tarea |
| PATCH | `/planes/:id/tareas/:tareaId` | Editar tarea |
| GET / POST | `/sesiones` | Listar / crear sesión |
| GET / PATCH | `/sesiones/:id` | Detalle / iniciar, continuar, cerrar |
| GET | `/sesiones/:id/resultados` | Evaluaciones y registros base de evidencias |
| PUT | `/sesiones/:id/resultados/:tareaId` | Guardado idempotente de evaluación |
| POST / GET | `/sesiones/:id/resultados/:tareaId/evidencias` | Adjuntar archivo/enlace / listar |
| GET | `/sesiones/:id/evidencias` | Evidencias de la sesión |
| GET / DELETE | `/evidencias/:id` | Metadatos / eliminar en sesión editable |
| GET | `/evidencias/:id/acceso` | JSON `{ url }`: enlace externo validado o descarga firmada 60 s |
| GET | `/evidencias/:id/archivo` | Redirección compatible; también requiere token |

IDs BIGINT se intercambian como cadenas. Los cuerpos se validan sin coerciones de objetos ni campos desconocidos. Errores `{ code, message, details }`, con 400 para datos inválidos, 401/403 para acceso, 404 inexistente, 409 conflicto, 413 archivo excesivo, 503 servicio/configuración no disponible y 500 para errores internos sin revelar secretos.

### Análisis con IA (S3-07)

La [API de análisis](../docs/sprint3/S3-07_API_ANALISIS_IA.md) añade POST
`/planes/:planId/analisis-ia`, GET `/:analisisId` y las acciones relativas
PUT `/:analisisId/revision`, POST `/:analisisId/ejecutar` y POST
`/:analisisId/reintentar`. Utiliza AuthGuard global, fuentes S3-02 y ProveedorIA
S3-03. La ejecución es síncrona, con avance durable por grupo y propuestas solo
en borrador. Aplicar `migrations/20261118000000_s3_07_ejecuciones_ia.sql` antes
de usarla, también en instalaciones nuevas. [Pruebas y límites](../docs/sprint3/S3-07_VERIFICACION.md).

### Indicadores y filtros (S3-04)

Las tres rutas de indicadores aceptan `desde`, `hasta` (ISO 8601 con zona explícita)
y `tarea_ids` (IDs únicos separados por comas). Omitirlos selecciona todas las fechas
y tareas del plan. Se filtra por cierre en el intervalo `[desde, hasta)`.
La selección vacía es inválida. Se conserva el JSON y los cálculos oficiales S3-01.
Contrato, ejemplos para React, distribución del SQL y errores:
[API de indicadores](../docs/sprint3/S3-04_API_INDICADORES.md).
Resultados reales de pruebas y pendientes:
[comprobación S3-04](../docs/sprint3/S3-04_VERIFICACION.md).

### Plan y tareas

```json
{"nombre":"Prueba de registro","objetivo":"Comprobar claridad","cupo":5,"tareas":[{"titulo":"Registrarse","descripcion":"Completa el formulario","criterio_exito":"Aparece confirmación","codigo":"T-01","orden":1}]}
```

Estados de plan: `borrador`, `activo`, `finalizado`. `cupo` positivo o `null`; cuenta todas las sesiones creadas y no puede reducirse por debajo de ellas. Las tareas se congelan después del primer inicio de sesión para conservar la evaluación histórica. Para evaluar tareas distintas, crea otro plan.

### Sesiones

- Alta manual pendiente: `{"plan_id":"1","codigo_participante":"P-001"}`.
- Alta anónima con código generado e inicio: `{"plan_id":"1","consentimiento_confirmado":true}`. No mezclar ambos contratos.
- PATCH inicio: `{"accion":"iniciar","consentimiento_confirmado":true}`; continuación: `{"accion":"continuar"}`; cierre: `{"accion":"cerrar"}`.
- Estados `pendiente → en_curso → cerrada`. Cierre exige al menos una tarea y resultados completos de todas. Una tarea evaluada como no completada sí cuenta como registrada.

### Resultados

```json
{"resultado":"con_ayuda","tiempo_segundos":61,"errores":2,"observacion":"Confusión en el menú"}
```

`resultado`: `sin_ayuda`, `con_ayuda`, `no_completado`. Tiempo y errores: enteros no negativos. Se conserva el contrato alternativo `completada`, `con_ayuda`, `duracion_segundos`, `cantidad_errores`, `observaciones`. La consulta expone ambos nombres. Un registro con resultado nulo solo asocia evidencias y no completa una evaluación.

### Evidencias

Archivo multipart en campo `archivo`, descripción opcional; o JSON `{"tipo":"enlace","ruta":"https://example.com","descripcion":null}`. Formatos: PNG/JPEG/WebP/GIF, MP4/WebM/MOV, MP3/WAV/OGG/M4A, PDF/TXT. 15 MB por archivo. Se exige coherencia entre extensión, MIME y firma. Modificación solo en sesión en curso con consentimiento; consulta también en cerradas. Archivos nuevos se suben a Storage privado. No existe un directorio local de archivos nuevos.

El borrado guarda una orden en `storage_deletions` antes de eliminar metadatos; el mantenimiento reintenta los fallos de Storage. Comandos: `npm run storage:cleanup`; `npm run storage:migrate` para inspección y `npm run storage:migrate -- --apply` para migrar originales locales.

## Pruebas

### Sprint Backlog de la entrega final

Rutas privadas bajo `/api/planes/:planId/sprints-producto/:sprintId`:

- `POST /borrador-ia`: `{version, solicitud_id, historia_ids, privacidad_confirmada:true}`. UUID v4, de una a diez historias del sprint. Gemini propone títulos, historias de usuario, prioridades 1–5, criterios y hasta tres tareas técnicas por historia. El servidor valida formato, privacidad y origen, conserva las fuentes redactadas y el borrador en `producto_sprint_eventos`, y rechaza respuestas si cambia la versión. Repetir una solicitud completada devuelve el mismo borrador. No aprueba ni modifica historias o tareas. Un fallo requiere consultar el tablero y preparar expresamente otra solicitud. La reserva de concurrencia dura dos minutos; no hay reenvío automático.
- `GET /exportar/markdown?version=N` y `GET /exportar/pdf?version=N`: descargan las historias seleccionadas, criterios, prioridad vigente del Product Backlog, responsables y tareas guardadas. Incluyen historias manuales y de matriz. Versión ausente: 400; versión obsoleta: 409; sprint de otro plan: 404. Respuestas `attachment`, `no-store`; Markdown limitado a 256 KiB y PDF con los límites del renderizador existente.

El detalle del sprint expone el último `borrador_ia` completado, incluso cuando queda fuera de los 300 eventos recientes. Los borradores permanecen separados del compromiso. No se requieren dependencias ni migraciones nuevas para estas rutas; se reutilizan las tablas S4 y el transporte Gemini de evaluación integral.

`npm test` incluye compilación, HTTP con servicios externos controlados y esquema/servicios contra PostgreSQL embebido. El ensayo contra Supabase real se describe en la guía de preparación y requiere la configuración del equipo.
