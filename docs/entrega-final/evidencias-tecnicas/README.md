# Evidencias técnicas comprobadas

La inspección corresponde exclusivamente al login público de AutoSolución. No se inició sesión ni se enviaron operaciones de modificación. Las capturas AS-01 a AS-06 son originales de Playwright, sin contraseñas ni datos privados.

| Evidencia | Contenido |
| --- | --- |
| [Inspección JSON](inspeccion-autosolucion.json) | Fecha, inventario DOM, tres acciones reales y milisegundos de automatización, teclado, estilos de foco, responsive y axe. |
| [Informe PDF](informe-inspeccion.pdf) / [HTML](informe-inspeccion.html) | Tareas, problemas, matrices y capturas; límites de cada conclusión. |
| [Matrices JSON](matrices-inspeccion.json) | 56 criterios: catálogo de 55 más DCU; cumplimientos limitados, problemas y aspectos no verificables. |
| [Trazabilidad CSV](matriz-trazabilidad.csv) | AF-01/02/03 → tarea → criterio → evidencia → mejora → aceptación. |
| [Matriz nativa PDF](matriz-dashboard.pdf), [Markdown](matriz-dashboard.md), [CSV](matriz-dashboard.csv) | Exportaciones de la evaluación real registrada en el Dashboard aislado. |
| [Pruebas de software](pruebas-software.json) | Comando, revisión, Node y resultados efectivos de regresión, integración, compilación y Playwright. |
| [Recorrido HTTP/SQL](recorrido-dashboard.json) | Creación y persistencia con NestJS y PostgreSQL local PGlite; no mocks de respuestas de negocio. |
| [Verificación de entregables](verificacion-entregables.json) | Navegación real, descargas UI, axe, prototipo y apertura de PDF en el visor Chromium. |
| [Estado de Gemini](estado-gemini.json) | Ausencia de configuración, demo explícita y respuestas 503 controladas. |
| [Prototipo manual HTML](prototipo-referencia-manual.html) / [JSON](prototipo-referencia-manual.json) | Propuesta de acceso y ayuda, hecha manualmente con el renderizador seguro del proyecto; NO Gemini. |
| [Comparación técnica del prototipo](comparacion-tecnica-prototipo.json) | Foco visible, campos obligatorios y ayuda navegable; no mide satisfacción o eficacia humanas. |
| [Product Backlog](product-backlog.pdf) / [Sprint Backlog](sprint-backlog.pdf) | Tres historias derivadas de problemas reales y seis tareas propuestas; no son cambios aplicados en AutoSolución. |

Se cubren Nielsen, Gestalt, metáforas, Norman, Shneiderman, accesibilidad seleccionada, DCU y eficacia/eficiencia/satisfacción. Los últimos aspectos se mantienen como no verificables cuando requieren personas. La inspección visual experta está identificada y no sustituye una medición. La severidad es estimación experta de impacto potencial. Cinco filas problemáticas representan tres problemas únicos.

AF-01 se comprueba con foco `:focus-visible`, contorno de ancho cero y ausencia de cambio visual equivalente; AF-02 observa la falta de ayuda en esta pantalla, sin afirmar que no exista por otros canales; AF-03 propone anunciar la obligatoriedad antes del envío y reconoce que los mensajes de validación actuales funcionan. No se certifica WCAG integral a partir de cero infracciones automáticas.

El prototipo tiene dos pantallas y validación local. Usa un dato ficticio visible, no una contraseña real, no autentica cuentas y no implementa el tema oscuro. Se verificaron navegación, obligatoriedad, foco de 3 px y ancho de 360 px. No se implementó ni desplegó en AutoSolución. La comparación técnica no justifica los cambios SUS del escenario ficticio.

**ESCENARIO SIMULADO — Datos sintéticos para demostración técnica. No corresponde a participantes reales.**

El registro de defectos del propio Dashboard utiliza datos ficticios para mostrar indicadores; el contraste se midió realmente con axe. [Defectos anteriores](defectos-dashboard-antes.json) conserva las 17 instancias de contraste reportadas antes de oscurecer los colores de éxito autónomo y asistido. La captura anterior permanece en la carpeta sintética. El registro final contiene el resultado después de corregirlos. La identidad de autenticación y la base de demostración son locales; se ejecutó la lógica de negocio real y no se contactó a Supabase compartido.
