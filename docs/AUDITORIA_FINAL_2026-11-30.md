# Auditoría final y corrección — Proyecto IHC, Grupo 6

Fecha: **30 de noviembre de 2026**, America/Guayaquil. Entrega prevista: **1 de diciembre de 2026**. Universidad Técnica de Ambato, FISEI, Interacción Humano–Computador.

La aplicación dispone de un recorrido técnico comprobado con servicios externos controlados. **Esta auditoría no acredita que el entorno compartido esté listo ni que las mejoras hayan sido validadas con participantes en la versión actual.** Las comprobaciones remotas y las evidencias institucionales pendientes se detallan abajo.

## 1. Estado inicial y referencia

- Repositorio: [Jonathan305g/Proyecto_IHC](https://github.com/Jonathan305g/Proyecto_IHC).
- Directorio: `C:\Users\Personal\Proyecto_IHC`. Árbol inicialmente limpio, sin archivos locales pendientes ni conflictos; rama inicial `main`.
- `git fetch origin` satisfactorio. `main` y `origin/main` coincidían en **`0d3caecda9f8cfe0df9e9627df0c3d1c7d9f71d9`** después de actualizar referencias.
- Existían `origin/develop` y las ramas de tareas S2/S3/S4, integración de evaluación integral y correcciones. No existía la rama solicitada ni localmente ni en el remoto.
- Se creó **`fix/ihc-entrega-final-verificacion` desde `origin/main`**. No se desarrolló sobre `main` o `develop`, no se fusionaron ramas y no se crearon PR.
- No se encontraron instrucciones `AGENTS.md` en el repositorio ni en sus directorios padre consultados.

Últimos cinco commits al comenzar:

```text
0d3caec Merge pull request #50 from Jonathan305g/develop
fae05f6 Merge pull request #49 from Jonathan305g/feature/evaluacion-integral-ia-formularios
cccffeb test(evaluacion): comprobar integracion y documentar entrega 0.5.0-rc.1
7c4e545 feat(interfaz): guiar evaluacion, cuestionarios y generacion de propuestas
62d86cf feat(evaluacion): persistir matrices, SUS/SEQ y propuestas visuales con Gemini
```

Se revisaron los README, guías de instalación/activación, documentos S2, S3-01 a S3-10, S4-01 a S4-09, registros técnicos, contratos de IA, documentación de evaluación integral, esquemas, migraciones, servicios, validaciones, configuración y pruebas. Las referencias históricas describen sus respectivas versiones; sus resultados no sustituyen una comprobación actual.

## 2. Arquitectura y alcance comprobado

React 19 y React Router consumen la API NestJS 11. PostgreSQL conserva planes, tareas, sesiones, resultados y módulos de evaluación; Supabase proporciona Auth y Storage privado. La API usa token verificado por el emisor y correo confirmado autorizado. Es un sistema de equipo compartido: los miembros autorizados acceden al mismo conjunto de planes; no existe propiedad privada por usuario.

Los módulos `producto_*` representan sprints del producto y están separados de las tablas académicas legadas. El módulo de evaluación incorpora seis tablas para estudios, capturas, filas, cuestionarios, ejecuciones y prototipos. Gemini se invoca desde el servidor. Las especificaciones visuales se validan y se convierten en HTML mediante un renderizador fijo.

Se conservaron tecnologías, versiones, dependencias y lockfiles. Se instaló Node **22.23.5** temporalmente, con verificación SHA-256 del archivo oficial, porque Node/npm no estaban en PATH. Se instalaron las dependencias mediante ambos `npm ci` y el Chromium de Playwright. No se crearon `.env` ni se cambiaron variables permanentes del equipo.

## 3. Matriz de los doce requisitos

“Implementado y probado” significa comprobación técnica local de esta ejecución. Los tests de navegador controlan API/Auth; los tests backend ejecutan HTTP, SQL y transacciones reales en PGlite desechable. No representan participantes ni servicios remotos.

| # | Requisito | Clasificación | Archivos, pruebas y límite |
|---|---|---|---|
| 1 | Diagnóstico del aplicativo original | **Parcialmente implementado** | `docs/sprint4/S4-09_EVALUACION_USABILIDAD.md` contiene un diagnóstico histórico de nuestro dashboard. La API y la matriz permiten evaluar una interfaz externa, pero no existe aquí una evaluación real completada de AutoSolución. Solo se inspeccionó su login público. |
| 2 | Nielsen, Gestalt, metáforas y diseño centrado en el usuario | **Parcialmente implementado** | `backend/src/evaluacion/catalogo.ts`: 55 criterios en nueve grupos; `docs/evaluacion/CATALOGO_Y_COBERTURA.md`. `backend/test/evaluacion-integral.test.cjs` prueba catálogo, revisión y evidencias. Falta acreditar su aplicación real al aplicativo externo y el proceso con usuarios. |
| 3 | Rediseño, wireframes y prototipo navegable | **Parcialmente implementado** | `backend/src/evaluacion/prototipo.ts`, `frontend/src/components/evaluation/ProposalStep.jsx`; tests integrales y Playwright prueban navegación, formularios, aislamiento y descarga HTML. No se encontraron wireframes institucionales ni enlace publicado de un prototipo final. La calidad del rediseño requiere revisión humana y Gemini real. |
| 4 | Web responsive | **Implementado y probado** | CSS del frontend; Playwright `evaluacion-integral.spec.js` y `sprint-backlog-final.spec.js` verifican contenido a 360 px; suite S4-08 comprueba teclado/foco. No equivale a certificación WCAG ni cobertura de todos los dispositivos. |
| 5 | Evaluaciones, tareas, participantes, tiempos, errores y satisfacción | **Implementado y probado** | Servicios de planes/sesiones/resultados y `evaluacion.service.ts`; `schema.test.cjs`, `sessions.test.cjs`, `evaluacion-integral.test.cjs`, regresión de ejecución y cuestionarios en navegador. Persistencia, consentimiento, estados, SUS/SEQ, versiones y referencias del mismo plan comprobados. |
| 6 | Dashboard interactivo | **Implementado y probado** | `indicators.service.ts`, SQL `database/sprint3/s3-01/metricas.sql`, componentes `dashboard/`; pruebas S3-01/S3-04 y `frontend/test/indicadores.test.js`. Se distinguen éxito autónomo/asistido, ausencia/cero y cobertura. |
| 7 | IA: análisis, clasificación y priorización | **Implementado, pero no comprobado** en el servicio real actual | Adaptador `analisis-ia/proveedor.ts`, `evaluacion/ia.ts`, revisión y severidad; suites S3-02/03/07/08 y evaluación integral pasan con transporte controlado. Existe evidencia documental de una llamada real del 17/11, pero faltan clave/modelo/cuota y llamada actual con imágenes y revisión de calidad. |
| 8 | Borradores del Sprint Backlog con historias, tareas, prioridades y criterios | **Implementado, pero no comprobado** con Gemini real | Corregido en `scrum/backlog-ia.service.ts` y `SprintBacklogAssistant.jsx`. Nuevas pruebas HTTP/SQL verifican salida estructurada, origen, privacidad, concurrencia, recuperación e idempotencia; Playwright prueba revisión e incorporación manual de tareas. El borrador se guarda separado del compromiso. Las historias y criterios sugeridos requieren decisión humana y no sobrescriben las historias comprometidas. |
| 9 | Exportación específica del Sprint Backlog en Markdown/PDF | **Implementado y probado** | Corregido en `scrum/backlog-export.ts` y el tablero. `sprint-backlog-final.test.cjs` comprueba contenido, prioridad, tareas manuales, privacidad, PDF real, versión, acceso y aislamiento; tres recorridos nuevos de navegador incluyen descargas. No se confunde con `/informes`. |
| 10 | Usuarios, SUS y comparación inicial/final | **Parcialmente implementado** | S4-09 aporta CSV/XLSX/documentos que declaran cinco participantes sobre `0.4.0-rc.1`; su autenticidad requiere confirmación del equipo. SUS/SEQ y comparación de tareas están implementados y probados, pero esos registros usan escalas 1–5 y no aportan diez respuestas SUS por participante ni repetición inicial/final de la candidata actual. La comparación de tareas no calcula por sí misma una diferencia SUS entre dos planes. |
| 11 | Implementación y validación de mejoras | **Parcialmente implementado** | Foco y protección de borradores: pruebas S4-08. Se corrigieron ayudas y carga relacionadas con H01/H02/H05 del registro S4-09. La numeración de tareas, unidad `pp` y aviso de retorno al backlog ya existían. Falta repetir con participantes las tareas afectadas y documentar el resultado final. |
| 12 | SCRUM y colaboración GitHub | **Implementado y probado** técnicamente | Sprints, responsables, tablero, review/retro y cierre: suites S4-02/04/08 y Playwright. `git log` y ramas remotas evidencian contribuciones y merges de tareas; `.github/workflows/ci.yml` configura verificación. La documentación de responsabilidades no demuestra por sí sola la participación institucional de cada integrante. |

## 4. Recorrido de evaluación externa

Se visitó [el login público de AutoSolución](https://autosolucion-mecanica-a8194d62bbbf.herokuapp.com/login) por HTTP y Chromium: **200**, título **IA AutoSolución**, campos de correo y contraseña. Se guardó una captura técnica local en `verification-results/auditoria/autosolucion-login.png`. No se introdujeron credenciales, no se inició sesión ni se evaluaron pantallas privadas. La disponibilidad de esa página no acredita el funcionamiento del aplicativo completo.

| Paso | Conexión y persistencia verificadas | Evidencia técnica / pendiente real |
|---|---|---|
| 1. Crear plan | API transaccional; recuperación al consultar | `schema.test.cjs`, regresión y asistente de planes. |
| 2. Consignas neutrales y éxito | Asistente serializa consignas, resultado esperado y criterio | `planWizard.test.js`, páginas NewPlan/PlanDetail. La neutralidad concreta requiere revisión del moderador. |
| 3. Participantes y consentimiento | Códigos anónimos, cupos y estados | `sessions.test.cjs`, `schema.test.cjs`; no se crearon participantes en el entorno real. |
| 4. Tiempo, errores y resultado | Cronómetro/borradores; PUT idempotente; cierre exige resultados | Tests de dominio, HTTP/SQL y `regression.spec.js`. |
| 5. Observaciones | Guardadas con resultados; preservadas durante revisión | Pruebas de resultados y S3-08. |
| 6. SUS y SEQ | Por sesión/tarea elegible; versión; ausencias explícitas; SUS solo completo | `evaluacion-integral.test.cjs` y navegador. Falta aplicación real a la candidata actual. |
| 7. Capturas | Optimización, firma/tamaño, límite y recuperación por evaluación | Pruebas integrales SQL/HTTP y Playwright. Las evidencias generales reutilizan Storage privado, controlado en tests. |
| 8. Matrices | Nueve métodos; criterios adicionales; evidencias y revisión humana | Catálogo, validaciones y pruebas integrales. |
| 9. Clasificación/severidad | Problema requiere observación, mejora, criterio y severidad 1–4; justificación en evidencia | DTO de filas y tests. No se demuestra el impacto real por validar el formulario. |
| 10. Capturas/observaciones con IA | Transportes multimodal y de observaciones, límites y errores probados | Servicio real actual pendiente de credenciales y cuota. |
| 11. Revisión de IA | Propuesta separada de decisión humana; aprobación explícita | S3-08, S3-09 y evaluación integral. |
| 12. Propuesta visual | Especificación validada, navegación, formularios, descarga y versiones | Tests de prototipo y Playwright; contenido de Gemini real pendiente. |
| 13. Historias y tareas | Matriz/hallazgo → historia → planificación → borrador IA → revisión de tarea → guardado | Integración S4-08 y pruebas nuevas del Sprint Backlog. No se guardan automáticamente las sugerencias como compromiso. |
| 14. Exportaciones | Informe de plan: Markdown/PDF; matriz: PDF/Markdown/CSV; prototipo: HTML/JSON; Sprint Backlog: Markdown/PDF | Pruebas de backend y navegador. Revisar los documentos reales antes de compartirlos. |
| 15. Comparación inicial/final | Tareas equivalentes explícitas y periodos; solo sesiones elegibles; no inventa datos ausentes | Suite S4-06 y navegador. La comparación con participantes reales y SUS inicial/final sigue pendiente. |

El recorrido completo está probado por partes y mediante `s4-08-integracion.test.cjs`, con SQL/HTTP reales y Auth/Gemini controlados. **No se ejecutó de extremo a extremo contra los servicios privados del equipo.** No se insertaron sesiones ficticias ni puntuaciones SUS en datos reales. Los fixtures técnicos existen únicamente en bases desechables y escenarios de navegador controlados.

## 5. Defectos confirmados y correcciones

| ID | Evidencia anterior | Corrección y comprobación |
|---|---|---|
| FINAL-01 | `/informes` exportaba resultados e historias vinculadas a hallazgos; no seleccionaba un sprint ni exportaba sus tareas. | Exportación específica por plan/sprint y versión; incluye historias seleccionadas, criterios, prioridad vigente y tareas guardadas. HTTP/SQL, Markdown, PDF real y navegador. |
| FINAL-02 | Los prompts S3-02 excluían expresamente generar historias y prioridades; la revisión creaba historias desde campos humanos y las tareas del sprint se redactaban manualmente. | Asistente Gemini de borradores con hasta diez historias, prioridad, aceptación y hasta tres tareas por historia. Esquema estricto, cobertura completa, fuentes redactadas, registro durable y revisión humana. No modifica automáticamente el compromiso. |
| FINAL-03 | `/informes` deshabilitaba botones al descargar, pero no comunicaba el estado de descarga, señalado como H02 en S4-09. | Texto `Descargando informe…` con `role=status`; navegador lo comprueba durante una descarga demorada. |
| FINAL-04 | Había unidad `pp` en comparación, pero faltaba su explicación; el editor no aclaraba que conservaría la observación original (H01/H05). | Explicación de diferencia B−A con ejemplo y nota de conservación de la fuente. Se conservaron cálculos y persistencia existentes. |
| FINAL-05 | La lista de actualización de `database/README.md` terminaba antes de S4 y evaluación integral. El README principal afirmaba que S4-09 no se incluía, aunque existían registros. | Se enumeran las tres migraciones faltantes y se precisa la versión histórica de S4-09. No se reescribieron las evidencias del equipo. |

Se revisaron los archivos modificados, se conservaron los PDF/XLSX/CSV y no se añadieron dependencias ni migraciones. El borrador sigue disponible aunque quede fuera de los 300 eventos recientes. Los errores de proveedor o cambios concurrentes no crean tareas ni sobrescriben historias.

## 6. Pruebas y resultados de esta ejecución

Los registros locales están en `verification-results/auditoria/` y el ejecutor integrado escribe `verification-results/sprint4/verificacion.json`. Ambas carpetas están ignoradas por Git. No se publican trazas ni configuración privada.

| Comprobación | Resultado / alcance |
|---|---|
| Instalación de backend/frontend con `npm ci` | Aprobada con los lockfiles existentes. |
| Regresión existente inicial | 231 backend + 44 frontend aprobadas; 34 recorridos Chromium aprobados. Comenzó tras añadir las primeras rutas, antes de ampliar los tests; no se presenta como una ejecución previa a toda modificación. |
| Pruebas nuevas del Sprint Backlog | HTTP NestJS, transacciones y SQL PGlite: acceso, origen, privacidad, transporte Gemini controlado, salida inválida, cuota, idempotencia, concurrencia, recarga, conservación del compromiso y exportaciones. |
| `npm run verify:sprint4` final | **APROBADO**, salida 0: **241 backend + 44 frontend + 37 Chromium**, cero fallos y cero omisiones dentro de las suites locales. TypeScript y Vite compilan. Registro iniciado `2026-12-01T03:05:53.420Z` (30/11, 22:05:53 Ecuador), sobre base `0d3caec` con las correcciones locales antes de sus commits. Log: `verification-results/auditoria/cierre.log`. |
| Migraciones locales | Todas se ejecutan repetidamente sobre PGlite; regresión de legado, restricciones, RLS e índices de FK aprobada. Ninguna nueva migración para las correcciones. |
| `git diff --check` | Sin errores en las revisiones realizadas; se repite antes de publicar. |
| Revisión de secretos | Solo ejemplos y credenciales técnicas controladas en tests; `.env`, runtime, dependencias, compilados, registros y captura pública quedan fuera de los commits. |
| `npm audit --prefix backend --json`, `npm audit --prefix frontend --json` | **0 vulnerabilidades reportadas** en ambos árboles de dependencias al consultar el registro. No se ejecutó `audit fix` ni se modificaron los lockfiles. |
| `npm run verify:environment` | **Pendiente**, salida 2 por configuración privada ausente; no llegó a conectarse a Supabase. |
| `verify-ai.cjs --live` | **Pendiente**, salida 1: faltan `IA_MODE=gemini`, `IA_MODEL` y clave. No se envió solicitud. |
| `verify-evaluation-ai.cjs --live` | **Pendiente**, salida 1: IA deshabilitada por defecto. No se envió solicitud. |
| `migrate-evaluation.cjs --check`, `migrate-sprint4.cjs --check` | **Pendientes**, salida 1 por conexión sin configurar. No se aplicó DDL remoto. |
| Ensayos remotos que escriben (`verify:live`, `verify-sprint4-live`) | **Omitidos**: no hay credenciales ni base desechable remota; no se usaron datos reales. |
| Accesibilidad manual completa | **Pendiente** con NVDA/Narrador, teclado y datos reales; las comprobaciones automáticas de foco/responsive no certifican conformidad integral. |

La compilación Vite emite un aviso por el paquete principal superior a 500 kB. Es un riesgo de rendimiento ya documentado, no un error de compilación. No se cambiaron versiones ni se reestructuraron módulos para silenciarlo.

Durante el desarrollo falló una aserción nueva que buscaba `Historia #1` sin el escape Markdown de `#`. Se corrigió la expectativa del test; el renderizador ya escapaba correctamente. Esta incidencia no se confunde con un defecto del producto. La ejecución final completa terminó sin fallos locales pendientes. Los diez resultados nuevos contados por Node incluyen su contenedor padre y nueve subpruebas; no se suman otra vez a los 241 del backend.

## 7. Gemini, servicios y seguridad

No existen `backend/.env` ni `frontend/.env` en este checkout. También se comprobó ausencia en el proceso de `GEMINI_API_KEY`, `IA_MODE`, `DATABASE_URL`, `SUPABASE_SECRET_KEY` y las credenciales E2E. No se buscaron claves en otros proyectos ni se solicitaron por el chat.

Faltan los valores reales de conexión PostgreSQL/TLS, Supabase URL/clave pública/clave secreta, correos autorizados, origen del frontend y configuración pública equivalente del cliente. Por ello no se verificaron cuentas confirmadas, registro público deshabilitado, bucket privado, descarga desde otra máquina ni estado real de las migraciones.

La evidencia de Gemini del 17/11 está descrita en `docs/sprint3/S3-03_VERIFICACION.md`: una entrada técnica de texto con contrato aceptado. No acredita imágenes, propuestas visuales, el nuevo borrador ni cuota disponible hoy. El modo de ejemplo sigue separado: no hay sustitución automática de Gemini por datos de demostración ante un fallo.

Se comprobaron AuthGuard global, BIGINT como cadenas, SQL parametrizado, pertenencia al plan, versiones optimistas, límites de archivos y tratamiento de errores. Las pruebas de generación visual cubren escape de texto, esquema, CSP y `iframe` aislado sin permiso de mismo origen. Gemini produce datos; el HTML ejecuta únicamente el script fijo del renderizador. La autorización y el transporte remoto están controlados en las pruebas locales; PGlite no acredita concurrencia entre procesos PostgreSQL independientes ni TLS de Supabase.

## 8. Entregables documentales y evidencias humanas

Disponibles: README de los tres niveles, instalación y contratos, documentos S2/S3/S4, catálogo y guías integrales, CSV y XLSX S4-09, informes de verificación, capturas técnicas antes/después de foco/navegación y PDF/Markdown de referencia técnica S4-07. El XLSX abre como contenedor válido y contiene siete hojas: Resumen, Preparacion, Hallazgos, Sesiones, Resultados, Observaciones y Guion.

**No se encontraron** `Plan_Detallado_Sprints_2_3_4_Grupo_6.pdf` ni `Informe_Proyecto_IHC_Grupo6.pdf`. Los únicos PDF versionados son las dos referencias técnicas S4-07; no son el informe institucional. No se puede comprobar portada UTA/FISEI, integrantes, objetivos, diagnóstico, fundamentos, arquitectura, métodos, implementación, IA, prototipos, usuarios/SUS, SCRUM, conclusiones y referencias de un documento ausente. No se inventó ni se reescribió ese PDF.

El enlace del repositorio fue comprobado con `git fetch` y acceso público. No se encontró un enlace institucional del prototipo navegable; se dispone de generación y descarga local de HTML. El equipo debe aportar el enlace final y verificarlo sin sesión privada del autor.

Los documentos S4-09 declaran cinco participantes, cincuenta pares sesión/tarea, 88% de éxito autónomo y satisfacción 4.20/5 sobre `0.4.0-rc.1`. Son **afirmaciones preexistentes del equipo**, no resultados obtenidos por esta auditoría. Se conservaron intactos. Sus códigos de consentimiento no vienen acompañados aquí de originales verificables; la inspección del XLSX y CSV no prueba que las sesiones ocurrieran. Esas escalas 1–5 tampoco sustituyen las diez respuestas SUS ni el SEQ 1–7 implementados posteriormente.

Evidencias que los integrantes todavía deben reunir:

1. Confirmar procedencia de S4-09, consentimientos, registros originales, versión, fechas y relación de cada hallazgo con la evidencia.
2. Ejecutar instalación y comprobación de servicios en un entorno controlado del equipo; conservar únicamente salidas sin secretos.
3. Registrar el diagnóstico real de AutoSolución, alcance de pantallas y tareas autorizadas; pedir autorización antes de entrar en sus áreas privadas.
4. Completar matrices y capturas propias sin información privada, justificando severidad, evidencia y criterios de aceptación.
5. Recoger SUS completo y SEQ en sus momentos previstos; no rellenar respuestas ausentes.
6. Aprobar las mejoras, implementarlas en el producto que corresponda y repetir tareas equivalentes con datos reales. Comparar coberturas y tamaños de muestra, sin atribuir causalidad no demostrada.
7. Aportar wireframes/prototipo final y su enlace; completar el informe institucional con resultados y referencias verificables, y confirmar las contribuciones de cada integrante.

## 9. Riesgos para la presentación del 1 de diciembre

| Prioridad | Riesgo | Acción concreta |
|---|---|---|
| Alta | Configuración/migraciones privadas no comprobadas; la aplicación puede no arrancar en el equipo de presentación. | Preparar `.env` privados, comprobar TLS/Auth/Storage y los esquemas S3/S4/evaluación antes de la demostración. |
| Alta | Gemini sin cuota, acceso o respuesta válida actual. | Probar texto, captura, prototipo y borrador en el servidor real, revisar contenido y guardar una propuesta real ya revisada. Ante fallo, mostrar su estado y los datos conservados. |
| Alta | Faltan diagnóstico externo, SUS y validación inicial/final de la versión actual. | Reunir evidencia real; declarar con precisión lo pendiente. No presentar los fixtures como resultados de usuarios. |
| Alta | Informe institucional y enlace de prototipo no disponibles. | El equipo debe aportar ambos y comprobar correspondencia con el commit presentado. |
| Media | Prototipo generado no integrado en AutoSolución. | Presentarlo como propuesta navegable; identificar por separado la implementación y evaluación posterior. |
| Media | Borrador IA interpretado como trabajo aprobado. | Revisar las sugerencias; cada tarea se incorpora con guardado explícito. Historias/prioridades/criterios propuestos no sobrescriben las historias comprometidas. |
| Media | Prioridad del Sprint Backlog cambia en el Product Backlog. | La descarga indica que usa la prioridad vigente; guardar ambos archivos juntos si se necesita conservar una evidencia temporal. No afirma congelar la prioridad histórica del cierre. |
| Media | Paquete Vite grande y red de presentación lenta. | Preparar el entorno y abrir las pantallas antes; no depender de una instalación durante la exposición. |

## 10. Pasos de demostración

1. Identificar rama/commit con `git branch --show-current` y `git rev-parse HEAD`. Instalar con los lockfiles. Configurar localmente los `.env` según sus ejemplos, sin sobrescribir archivos existentes ni proyectar claves.
2. Sobre una base de desarrollo controlada, seguir `database/README.md`. Aplicar únicamente las migraciones pendientes con el procedimiento del equipo; no reinicializar tablas ni cargar `02_datos_ejemplo.sql` en datos reales. Comprobar S4 y evaluación con sus scripts `--check`.
3. Ejecutar `npm run verify:environment`. Comprobar Gemini con los scripts documentados y la configuración privada del servidor. Para el borrador, verificar desde el tablero una selección pequeña y revisar la respuesta.
4. Iniciar `npm run dev:backend` y `npm run dev:frontend` en terminales separadas. Entrar al dashboard con una cuenta confirmada autorizada. Abrir AutoSolución en otra pestaña; autenticarse allí únicamente con autorización del responsable.
5. Crear un plan para el alcance externo realmente accesible. Definir consignas sin indicar dónde pulsar y criterios de éxito observables. Revisar las tareas antes del primer inicio, que congela su definición.
6. Con participante y consentimiento reales, ejecutar cada tarea, cronometrar, registrar errores/resultados/observaciones y guardar. Recoger SEQ después del intento. Cerrar la sesión cuando estén todos los resultados y recoger SUS con sus diez respuestas. Si no hay participante, mostrar el recorrido sin crear una sesión ni puntuaciones ficticias.
7. Crear una evaluación integral del plan con referencia externa. Subir capturas propias, aplicar métodos y guardar evidencia, problema, severidad, mejora y criterio. Recargar para demostrar recuperación.
8. Revisar privacidad antes de analizar capturas u observaciones. Contrastar la respuesta de Gemini y guardar la decisión humana. Generar el prototipo desde problemas revisados, navegar entre pantallas y revisar sus formularios y descargas.
9. Crear la historia desde el problema revisado, estimar y priorizar, definir responsables y planificar un sprint. Abrir el tablero, seleccionar historias y generar el borrador del Sprint Backlog. Explicar que es una propuesta. Revisar una tarea sugerida, ajustar el formulario y guardarla; recargar.
10. Descargar **Sprint Backlog Markdown y PDF** desde el tablero y comprobar sus historias/tareas. Descargar el informe y la matriz desde sus pantallas, explicando sus alcances diferentes.
11. Mostrar dashboard y, solo con datos reales equivalentes, comparar planes o periodos inicial/final. Conservar denominadores, cobertura y valores ausentes. Consultar SUS por plan y documentar su comparación real; no inventar diferencias.
12. Mostrar tablero, review, retrospectiva y cierre; identificar en GitHub los commits/evidencias del equipo. Comunicar las verificaciones humanas pendientes junto a la versión exacta mostrada.

## 11. Commits y publicación

Commits de código creados después de aprobar las comprobaciones locales:

| Commit | Contenido |
|---|---|
| `471edf5` | `fix(sprint-backlog): completar borradores Gemini y exportaciones Markdown/PDF` — rutas, persistencia, asistente, exportación, contrato y regresiones. |
| `f0c97d0` | `fix(usabilidad): comunicar descargas y aclarar comparacion y revision` — estado de descarga, aclaraciones H01/H05 y prueba de espera visible. |

Este informe, la precisión del README principal y la lista completa de migraciones se agrupan en el commit documental `docs(auditoria): registrar verificacion final y pendientes de entrega`. Su SHA se obtiene con `git log --oneline 0d3caec..HEAD`, sin introducir una referencia circular al propio commit dentro del archivo.

**Publicación de la rama aprobada:** el primer `git push --set-upstream origin fix/ihc-entrega-final-verificacion` terminó con salida 0. Se verificó mediante `git ls-remote` la referencia remota **`f0c97d05e4a1d155e0e31d3f9857358744d451d7`** antes de registrar este informe. La documentación de cierre se publica en esa misma rama. Para comprobar la versión completa recibida, comparar `git rev-parse HEAD` y `git ls-remote origin refs/heads/fix/ihc-entrega-final-verificacion`.

La comprobación integrada aprobada corresponde al código de esos commits; después solo se modificó documentación. Los servicios privados ausentes se declaran pendientes y no se presentan como aprobados. No se utilizó force push, no se modificaron `main`/`develop` ni se creó PR. La sugerencia automática de GitHub para abrir un PR durante el push no se ejecutó. El estado de CI remoto, si está en curso, no se confunde con la verificación local aprobada.
