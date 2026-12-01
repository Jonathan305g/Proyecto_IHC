# Evaluación integral de interfaces

## Alcance de esta ampliación

La aplicación mantiene el recorrido de plan, tareas, sesiones, resultados, observaciones, revisión humana, backlog y sprints. Se incorporan matrices de criterios, cuestionarios SUS/SEQ, capturas como entrada de Gemini y propuestas HTML navegables.

El examen mencionado sirve como referencia del proceso: observar una interfaz, ejecutar tareas, describir problemas y definir cambios. Se incluyen nueve grupos de criterios del material de clase y criterios adicionales editables para recoger indicaciones específicas.

## Requisitos

- Repositorio `Jonathan305g/Proyecto_IHC`, con las migraciones de S3 y S4 ya instaladas.
- Node.js 22.12 o posterior y Git.
- Configuración privada del servidor en `backend/.env` y del cliente en su configuración actual.
- `IA_MODE=gemini`, `GEMINI_API_KEY` e `IA_MODEL` compatibles con imágenes para las operaciones con IA. El resto de la aplicación funciona sin enviar solicitudes a Gemini.
- Se reutilizan los límites actuales `IA_TIMEOUT_MS`, `IA_TOTAL_TIMEOUT_MS` e `IA_MAX_OUTPUT_TOKENS`. El análisis visual realiza una solicitud por selección, con un máximo de diez criterios; la generación acepta hasta veinte problemas revisados. No hay reenvíos automáticos por error de red.

## Instalación desde la rama importada

Ejecutar en PowerShell, desde la raíz del repositorio:

```powershell
cd "C:\Users\ASUS\Desktop\PROYECTO_IHC"
npm ci --prefix backend
if ($LASTEXITCODE -ne 0) { throw "No se instalaron las dependencias del servidor." }
npm ci --prefix frontend
if ($LASTEXITCODE -ne 0) { throw "No se instalaron las dependencias de la interfaz." }
npm run build
if ($LASTEXITCODE -ne 0) { throw "La compilación no terminó correctamente." }
node --env-file=backend/.env backend/scripts/migrate-evaluation.cjs --apply
if ($LASTEXITCODE -ne 0) { throw "Revisa la conexión y las migraciones anteriores antes de iniciar." }
node --env-file=backend/.env backend/scripts/migrate-evaluation.cjs --check
```

La migración crea seis tablas adicionales y sus índices, claves y protección RLS. Conserva usuarios y registros previos. Las capturas se guardan en la base de datos, protegidas por la API autenticada, con un máximo de tres imágenes optimizadas de 1 MiB por evaluación. No se añaden buckets públicos ni claves en React.

Iniciar en dos terminales:

```powershell
cd "C:\Users\ASUS\Desktop\PROYECTO_IHC"
npm run dev:backend
```

```powershell
cd "C:\Users\ASUS\Desktop\PROYECTO_IHC"
npm run dev:frontend
```

Abrir `http://localhost:5173` y entrar con una cuenta autorizada del equipo.

## Recorrido de uso

### 1. Plan y tareas

Crear el plan y definir las tareas antes de iniciar sesiones. La consigna plantea la necesidad; el criterio de éxito establece cómo se sabe que se completó. Las ayudas de los formularios explican estas diferencias y ofrecen ejemplos.

### 2. Sesiones y cuestionarios

Registrar consentimiento, resultado, tiempo, errores y observaciones por tarea. En **Cuestionarios SUS y SEQ**, elegir el plan y la sesión:

- SEQ: facilidad de la tarea, de 1 (muy difícil) a 7 (muy fácil), tras cada intento registrado.
- SUS: diez respuestas de 1 a 5, al terminar y cerrar la sesión.
- Una respuesta en blanco permanece ausente. SUS solo se calcula con las diez respuestas.
- Los resúmenes se calculan con las sesiones cerradas elegibles. Las respuestas de una sesión en curso se conservan para continuar.
- SUS es una puntuación sobre 100, no un porcentaje de usuarios satisfechos. Mantener la misma redacción del cuestionario entre versiones.

### 3. Evaluar una interfaz

Abrir **Evaluar una interfaz**, elegir el plan y crear una evaluación. Indicar nombre, pantalla, contexto y métodos. El enlace es una referencia: las imágenes que se analizan son las capturas guardadas, sin navegación automática a sitios externos.

En el paso **Interfaz**, guardar hasta tres capturas PNG/JPG legibles. El navegador optimiza las imágenes y elimina metadatos al reconstruirlas. Revisar su contenido antes de confirmar su envío a Gemini. Se puede corregir el contexto antes de registrar revisiones; después se conserva el alcance para proteger la trazabilidad.

### 4. Matriz y mejoras

Elegir un método y revisar sus criterios. Cada fila permite vincular una tarea, capturas y resultados de sesiones cerradas con consentimiento. Los estados son:

| Estado | Uso |
|---|---|
| Pendiente | Todavía no se revisó. |
| Cumple en lo comprobado | La evidencia permite sustentar el resultado dentro del alcance revisado. |
| Se encontró un problema | Registrar observación, mejora, criterio de aceptación y severidad. |
| No aplica | Justificar por qué queda fuera del contexto. |
| Falta evidencia | La captura o información disponible no permite decidir. |

La cobertura cuenta los criterios comprobados frente a los aplicables. El porcentaje de cumplimiento utiliza únicamente las filas cumple/no cumple y se conserva separado de la cobertura. Los criterios pendientes o no verificables no cuentan como aprobados.

Para apoyo de IA: seleccionar hasta diez criterios, revisar las capturas y confirmar privacidad. La respuesta queda como propuesta, sin cambiar la decisión humana de la matriz. **Usar propuesta en el formulario** permite corregirla; **Guardar revisión del criterio** incorpora la decisión.

La IA no puede declarar comprobados criterios de teclado, semántica, tiempos o contraste medido a partir de imágenes. El servidor rechaza esas afirmaciones. Para dichos criterios, registrar la prueba o medida correspondiente antes de decidir.

La selección de accesibilidad cubre doce criterios WCAG 2.2. El informe documenta ese alcance; no representa una certificación completa de accesibilidad.

Si la clase o el examen incorpora otro criterio, usar **Añadir un criterio de clase**: nombre, pregunta, evidencia requerida, referencia y tipo de comprobación.

### 5. Backlog y sprints

Desde un problema revisado, abrir **Incorporar esta mejora al backlog**, definir título, puntos y prioridad y confirmar. El servidor crea una sola historia por revisión y conserva su origen. La descripción identifica evaluación y criterio. La matriz enlaza a la historia.

El resto del trabajo continúa en el backlog, la planificación, el tablero y el cierre existentes. Los puntos indican esfuerzo relativo; prioridad 1 es la más alta.

### 6. Propuesta visual

Abrir **Propuesta visual**, seleccionar hasta veinte problemas revisados y confirmar la privacidad. Gemini genera una especificación de una a tres pantallas; el servidor valida sus campos, referencias y cobertura de mejoras y construye HTML interactivo.

La vista previa permite navegar, completar campos obligatorios y obtener confirmaciones locales. Se puede alternar escritorio/teléfono y descargar HTML o la especificación. Las versiones anteriores permanecen disponibles con su versión de matriz de origen.

La propuesta es un prototipo para revisión. Para incorporar su funcionamiento al producto evaluado hay que integrar su código con el producto y volver a comprobar las tareas. La nueva versión no se considera una mejora demostrada hasta recoger resultados de evaluación.

### 7. Exportación

En **Informe**, descargar PDF, Markdown o matriz CSV. El detalle incluye revisiones humanas; las sugerencias de IA sin revisar no se presentan como mejoras aprobadas. El CSV utiliza UTF-8 con BOM y separador punto y coma.

El informe integral incluye el cuestionario de las sesiones cerradas de todo el plan, sin filtro temporal. Para resultados de tareas y comparación por período, usar **Exportar informe**. Se conservan ambas opciones con enlaces entre ellas para hacer visible su alcance.

## Comprobaciones técnicas

```powershell
npm test
npm run build
npx --prefix frontend playwright install chromium
npm run test:e2e --prefix frontend
```

Las pruebas automáticas utilizan PostgreSQL desechable y transporte de IA controlado. Comprueban contratos, persistencia, aislamiento, cálculo y manejo de fallos; no constituyen sesiones con participantes ni una prueba de calidad del contenido de Gemini.

Comprobación real adicional con las credenciales privadas del servidor:

```powershell
node --env-file=backend/.env backend/scripts/verify-evaluation-ai.cjs --live
```

Realiza dos solicitudes con la imagen técnica de referencia incluida y genera `verification-results/evaluacion/propuesta-live.html` y un registro de conexión. No requiere introducir credenciales en el chat. Revisar el resultado visual y la cuota del proyecto si el proveedor devuelve un límite.

## Recuperación de errores

- **Versión antigua:** conservar el texto del formulario, actualizar la evaluación y repetir la revisión sobre la versión vigente.
- **Respuesta perdida de IA:** actualizar los datos y consultar las ejecuciones guardadas antes de enviar otra selección. La misma solicitud completada devuelve el resultado previo.
- **Cuota o indisponibilidad:** los datos de evaluación permanecen guardados; no existe cambio automático a demostración.
- **Respuesta incompleta:** reducir la selección de criterios o aumentar el límite de salida dentro de los valores admitidos por el servidor.
- **Referencia ajena:** seleccionar únicamente tareas, capturas y resultados del plan y de la evaluación correspondiente.
- **Datos de alcance ya revisados:** crear otra evaluación para una interfaz o contexto distinto; el nombre puede corregirse conservando el origen.

## Recolección con participantes

Esta ampliación prepara las funciones del producto. Los registros reales de S4-09 y la validación posterior de S4-10 se realizan cuando se disponga de participantes y evidencias. Los ejemplos técnicos del paquete se identifican como comprobaciones del software.
