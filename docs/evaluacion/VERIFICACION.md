# Verificación de la ampliación

Fecha: 30/11/2026. Candidata: `0.5.0-rc.1`. Base de desarrollo: `25c54f98cb23b8a512c3dd258b9152bcbe82b09f`. El paquete contiene el commit final y la huella del árbol en su manifiesto; `git rev-parse HEAD` identifica la versión importada.

## Resultado técnico

| Comprobación | Resultado |
|---|---|
| `npm test` · servidor | 231 pruebas aprobadas, 0 fallos. |
| `npm test` · cliente | 44 pruebas aprobadas, 0 fallos. |
| Playwright · aplicación completa | 34 recorridos aprobados, 0 fallos. |
| `npm run build` | Servidor TypeScript y cliente Vite compilados. |
| Revisión visual interna | Formularios y matriz en escritorio; cuestionarios a 360 px. |
| Scripts de migración y conexión | Ayuda y argumentos verificados; aplicación remota pendiente del entorno privado. |

Las pruebas SQL ejecutan migraciones y consultas reales sobre PostgreSQL desechable PGlite. Los recorridos de navegador usan contratos de API y autenticación controlados. No se modificó la base del equipo durante estas comprobaciones.

## Casos cubiertos

| Área | Comprobaciones |
|---|---|
| Catálogo | 55 códigos únicos, nueve grupos y tipos de evidencia. |
| SUS | Referencia 77.5; extremos 0/100; punto medio 50; ausencia produce valor nulo. |
| SEQ | Enteros 1–7, tareas intentadas de la sesión, duplicados y alcance inválido. |
| Persistencia | Creación idempotente, versiones, recarga, borradores y conflicto de edición. |
| Datos previos | Regresión de planes, resultados, revisión, backlog, sprints, cierre y exportación. |
| Esquema | Migración repetible, claves foráneas indexadas y seis tablas con RLS. |
| Capturas | Autenticación, pertenencia al plan, firma, tamaño, optimización y recuperación. |
| Matriz | Evidencia y justificación, problemas revisados, referencias válidas y criterios de clase. |
| Backlog | Una historia por criterio revisado, origen conservado y repetición sin duplicados. |
| IA | Envío multimodal, privacidad, esquema local, propuestas separadas de la revisión y cuotas. |
| Concurrencia | Solicitudes repetidas, reserva de ejecución, recuperación del plazo y respuestas vencidas. |
| Tiempo de espera | Cancelación y límite incluso ante un transporte que no responde al aborto. |
| Alcance de evidencia | Una captura no aprueba interacción, semántica, tiempos ni mediciones. |
| Propuesta visual | Especificación válida, cobertura de mejoras, escape de textos, CSP y marco aislado. |
| Navegador | Creación, capturas, revisión humana, errores de guardado, salida con cambios, SUS/SEQ, navegación del prototipo y validación de sus campos. |
| Descargas | PDF, Markdown, CSV, HTML y especificación; protección de fórmulas en CSV. |
| Teléfono | Contenido dentro de 360 px y descargas disponibles. |

## Reproducción

Desde la raíz, después de instalar dependencias:

```powershell
npm test
if ($LASTEXITCODE -ne 0) { throw "Fallaron las pruebas." }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Falló la compilación." }
Push-Location frontend
try {
    npx playwright install chromium
    if ($LASTEXITCODE -ne 0) { throw "No se instaló Chromium." }
} finally { Pop-Location }
npm run test:e2e --prefix frontend
if ($LASTEXITCODE -ne 0) { throw "Fallaron los recorridos del navegador." }
```

En el entorno de construcción se utilizó Chromium Headless Shell 141 con `CHROMIUM_EXECUTABLE_PATH`, debido a las restricciones de ejecución del contenedor. En Windows Playwright utiliza su instalación normal; no hay que copiar esa variable.

## Pendientes del entorno privado

1. Aplicar y comprobar la migración en la base del equipo con `migrate-evaluation.cjs --apply` y `--check`.
2. Probar el proveedor configurado con `node --env-file=backend/.env backend/scripts/verify-evaluation-ai.cjs --live`. Envía dos solicitudes técnicas y guarda el resultado para inspección. Las pruebas automáticas no validan la calidad del contenido de un modelo real ni su cuota.
3. Completar un recorrido con una captura propia sin datos personales, una revisión humana, una propuesta y sus descargas.
4. Recoger sesiones con participantes para S4-09 y repetir las tareas afectadas después de S4-10.

## Límites conocidos

- La matriz de accesibilidad contiene doce comprobaciones seleccionadas de WCAG 2.2; no certifica conformidad integral.
- El prototipo HTML realiza navegación y confirmaciones locales; su integración con el producto evaluado es una fase posterior.
- El informe integral agrega cuestionarios de las sesiones cerradas del plan completo. Los filtros de período y la comparación de resultados se mantienen en las pantallas existentes.
- Vite emite un aviso por el paquete principal de aproximadamente 504 kB antes de compresión. La compilación termina y las nuevas pantallas se cargan por separado.
- Esta entrega prepara funciones del producto. No acredita sesiones reales, resultados de usabilidad ni mejoras demostradas con participantes.
