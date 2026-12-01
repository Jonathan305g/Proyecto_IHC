# Evaluación final de AutoSolución — Grupo 6

Universidad Técnica de Ambato · FISEI · Interacción Humano–Computador.
Integrantes: Emilio Abril, Manuel Cusme, Jonathan Gamboa, Pablo Lozada y William Martinez.

Base: `main` en `339bf5da3c3ef32f73e656ade215b116c26d2e11`, que integra el PR #51. Trabajo independiente en `test/ihc-evaluacion-final-autosolucion`; sin PR ni fusiones. Fechas de los registros en UTC; la inspección corresponde al 30 de noviembre de 2026 en Ecuador.

**ESCENARIO SIMULADO — Datos sintéticos para demostración técnica. No corresponde a participantes reales.**

Ese aviso identifica los resultados académicos. La inspección pública y las pruebas de software son comprobaciones técnicas reales y se conservan aparte.

## Evidencia disponible

| Conjunto | Contenido y alcance |
| --- | --- |
| [Evidencias técnicas](evidencias-tecnicas/README.md) | Inspección real del login, seis capturas originales, tres tareas automatizadas, 56 criterios revisados, tres problemas, trazabilidad, backlog, pruebas y prototipo manual. |
| [Escenario simulado](escenario-simulado/README.md) | Tres perfiles ficticios, dos escenarios, 18 resultados, 60 respuestas SUS y 18 SEQ, matrices y exportaciones del Dashboard. |
| [Informe complementario PDF](informe-complementario.pdf) | Institución, integrantes, metodología y separación entre historia, inspección técnica y demostración académica. |
| [Verificación de entregables](evidencias-tecnicas/verificacion-entregables.json) | Resultados efectivos del navegador, descargas, accesibilidad y apertura de PDF. |

No se encontró el PDF institucional original ni el plan detallado de sprints mencionado en la documentación. El informe complementario no sustituye ni afirma revisar esos archivos. Las evaluaciones históricas del propio Dashboard se mantienen en su documentación original.

## Resultados y límites

Se automatizaron cambio de tema, mostrar/ocultar el campo de contraseña vacío y validación del formulario vacío de AutoSolución. No hubo credenciales autorizadas disponibles: no se accedió a pantallas privadas ni se modificaron datos del sitio. Las duraciones registradas son de automatización.

Se documentaron AF-01 (foco visual del botón principal), AF-02 (falta de ayuda visible en el login) y AF-03 (obligatoriedad no indicada antes de enviar). Severidad e impacto son estimaciones expertas; la validación personalizada sí muestra errores concretos. Axe no detectó infracciones en ese login; esto no certifica conformidad integral.

El Dashboard local ejecutó NestJS, SQL y las migraciones sobre PGlite aislado. Se crearon planes separados, resultados, cuestionarios, indicadores, matrices con capturas reales, comparación, historias, tareas y exportaciones. La identidad de autenticación es exclusivamente local y controlada. El sprint técnico contiene propuestas; los cambios de estado, review y cierre del otro sprint son ficticios.

Gemini real **no se ejecutó**: no existe configuración privada válida en el entorno. Se comprobó el modo demo explícito de observaciones, que devuelve cero hallazgos, y la respuesta 503 de las rutas de prototipo y borrador IA. El [prototipo navegable](evidencias-tecnicas/prototipo-referencia-manual.html) y los borradores incluidos son **manuales**, renderizados con los módulos existentes. El prototipo valida datos ficticios localmente; no autentica cuentas ni implementa todas las funciones de AutoSolución.

La revisión automática del Dashboard encontró contraste insuficiente en los colores de éxito autónomo y asistido. Se conservaron el registro y la captura anteriores, y se oscurecieron ambos colores. Las verificaciones posteriores constan en el registro de entregables; no se atribuye esta corrección a AutoSolución.

## Demostración reproducible

Requisitos: Node >=22.12, dependencias de `backend` y `frontend`, Playwright Chromium instalado y `pdftotext` en PATH. La ejecución registrada utilizó Node 22.23.5 y axe-core 4.14.1. No se requiere Supabase ni una contraseña real. Axe puede instalarse en una carpeta temporal, fuera del proyecto:

```powershell
$runtimeIhc = "$env:TEMP/ihc-audit-runtime/node-v22.23.5-win-x64"
if (Test-Path "$runtimeIhc/node.exe") { $env:PATH = "$runtimeIhc;$env:PATH" }
New-Item -ItemType Directory -Force verification-results/evaluacion-final | Out-Null
npm.cmd install --prefix "$env:TEMP/ihc-audit-tools" axe-core@4.14.1 --no-audit --no-fund
$env:IHC_AXE_PATH = "$env:TEMP/ihc-audit-tools/node_modules/axe-core/axe.min.js"
npm.cmd run verify:sprint4 *> verification-results/evaluacion-final/regresion.log
node scripts/entrega-final/inspeccionar-autosolucion.cjs
node scripts/entrega-final/demo-autosolucion.cjs --serve
```

Ejecutar desde la raíz del repositorio. El inspector vuelve a consultar el sitio público: si cambió, revisar la evidencia y las matrices antes de reutilizar las conclusiones. El script de demostración aplica las migraciones únicamente en `verification-results/evaluacion-final/bd-demo-*`, ignora cualquier URI de base heredada y escucha en loopback. No ejecutar estas instrucciones contra una base compartida. Las dependencias PGlite ya pertenecen al proyecto.

En otra terminal, con el mismo Node y `IHC_AXE_PATH`:

```powershell
node scripts/entrega-final/preparar-informes.cjs
node scripts/entrega-final/verificar-entregables.cjs
```

`preparar-informes.cjs` requiere el registro de regresión en `verification-results/evaluacion-final/regresion.log`; para regenerarlo usar `npm.cmd run verify:sprint4 *> verification-results/evaluacion-final/regresion.log`. Los scripts generan artefactos en esta carpeta y registros temporales ignorados por Git. La demostración crea una base nueva en cada ejecución y conserva la anterior. Detener con Ctrl+C. No se inicia ningún servidor público.

El recorrido UI usa Chromium headless shell, como la suite del proyecto; los PDF se abren además con Chromium completo. Dos intentos previos de descarga UI en el segundo motor fallaron con `Failed to fetch` al convertir a Blob, aunque la exportación HTTP tenía bytes válidos. El registro conserva esta limitación del entorno sin atribuirle una causa no comprobada. Axe conserva también resultados incompletos que requieren revisión manual: cero infracciones automáticas no significa cero aspectos pendientes.

Para presentar, abrir `http://127.0.0.1:4175`: planes → resultados del plan inicial → instrumentos → matriz → comparación de planes 2 y 3 → tablero y cierre del sprint simulado. Seleccionar equivalencias AT-01/AT-02/AT-03 en la comparación. Mostrar después el prototipo manual, los informes y las descargas. El plan 1 mantiene la inspección técnica sin participantes; los planes 2 y 3 tienen tres perfiles ficticios cada uno.

## Validación humana pendiente

Faltan consentimiento real, reclutamiento, sesiones observadas, tiempos y errores humanos, respuestas SUS/SEQ de personas y prueba posterior con la solución implementada. También faltan acceso autorizado a áreas privadas, comprobación con lector de pantalla y revisión de propuestas de Gemini real. La diferencia sintética inicial/posterior demuestra cálculos y persistencia; no demuestra una mejora real de usabilidad.

## Comprobación y publicación

La ejecución registrada aprobó 241 pruebas backend, 44 frontend y 37 Playwright, ambas compilaciones y los 13 grupos de comprobaciones de entregables. Se abrieron 11 PDF en el visor Chromium y se extrajo su texto en UTF-8; se revisaron visualmente capturas y primeras páginas. No se afirma una auditoría editorial de cada página. Axe dejó cero infracciones en las tres pantallas del Dashboard comprobadas; los resultados incompletos quedan registrados.

`177b931` corrige el contraste y `9cbcd4d` incorpora los scripts reproducibles. El commit documental de esta entrega se identifica con `git log --oneline 339bf5d..test/ihc-evaluacion-final-autosolucion`. [MANIFIESTO.json](MANIFIESTO.json) enumera archivos y SHA-256; normaliza a LF los textos para permitir comprobación entre sistemas. Se excluyen bases locales, tokens, dependencias y logs de ejecución. El sellado se reproduce con `node scripts/entrega-final/sellar-entrega.cjs` después de una verificación aprobada.
