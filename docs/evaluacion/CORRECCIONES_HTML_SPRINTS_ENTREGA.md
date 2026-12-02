# Correcciones de propuesta HTML y primer sprint

Grupo 6 · Interacción Humano–Computador · 1 de diciembre de 2026.

Rama de entrega: `fix/propuesta-html-y-recorrido-completo`.
Base: `fix/propuesta-html-funcional-y-cobertura` en `911f2617c13716d791a44d7f6a7689572438771b`.
Main consultado: `339bf5da3c3ef32f73e656ade215b116c26d2e11`.

## 1. Qué incluye esta entrega

Incluye los cambios de la rama anterior y las correcciones posteriores. El paquete lleva la rama Git con su historial, un parche consolidado respecto de main, los archivos modificados, instrucciones de importación y evidencia de pruebas. No requiere desplegar el aplicativo.

| Problema comunicado | Corrección |
|---|---|
| El HTML parece un instructivo | Pantallas operativas del producto evaluado: clientes, búsqueda, seguimiento, filtros y diagnóstico. Las recomendaciones y su trazabilidad quedan en un desplegable secundario. |
| La generación falla pero un HTML se puede descargar | Generar crea una versión; descargar utiliza la versión seleccionada. Se muestran origen, fecha y versión fuente. Si falla una generación se identifica expresamente que sigue disponible una versión anterior. |
| Respuesta de Gemini incompatible | Validación local estricta y una reparación de estructura como máximo. Los errores de formato no reemplazan propuestas anteriores ni borran la evaluación. Las claves de detalle, las tablas y la trazabilidad también se validan. |
| Se muestra el diagnóstico de otra orden | El selector se vincula con la clave estable del registro; reordenar las opciones conserva el diagnóstico y el total correspondientes. Se reconocen claves visibles de versiones anteriores. |
| Un identificador detiene el HTML | Los identificadores de pantallas, campos y pestañas se construyen internamente. Los nombres proporcionados por el modelo no colisionan con los datos JSON ni con el controlador. |
| La plantilla afirma aplicar cambios que no implementó | La plantilla local mantiene los requisitos solicitados como pendientes. Conserva la marca del producto y no certifica requisitos arbitrarios por copiar su texto. Gemini puede separar cambios implementados y pendientes. |
| Sprints del producto está vacío | Se agrega una guía que permite guardar puntos, registrar responsables y preparar un formulario de planificación. El sprint se registra únicamente al guardar dicho formulario. Después se agregan tareas desde el tablero. |
| Vista móvil desborda por su navegación | La navegación del HTML queda contenida y desplazable dentro del ancho móvil. Se comprueba el ejemplo automotriz a 360 píxeles. |

El HTML es un prototipo operativo con registros de ejemplo y acciones locales. No conecta con la base del taller ni constituye una migración o sustitución de su aplicación original. El ejemplo está en [Autosolucion_Interfaz_Mejorada.html](ejemplos/Autosolucion_Interfaz_Mejorada.html). La vista previa del evaluador y su descarga usan el mismo renderizador.

## 2. Qué se ha verificado

Pruebas realizadas con el código de esta entrega, sin utilizar credenciales de producción ni modificar la base compartida:

| Comprobación | Resultado | Alcance |
|---|---|---|
| Backend: `npm test --prefix backend` | 252 aprobadas, 0 fallos, 0 omitidas | Contratos, servicios, HTTP, PostgreSQL desechable, permisos, versiones, idempotencia, IA controlada y exportaciones. Incluye subpruebas. |
| Frontend: `npm test --prefix frontend` | 44 aprobadas, 0 fallos, 0 omitidas | Reglas de interfaz, estado y persistencia del borrador. |
| Navegador: `npm run test:e2e --prefix frontend` | 43 aprobadas, 0 fallos | Interacción React con API y autenticación controladas; HTML autónomo ejecutado en Chromium. |
| Compilación backend y frontend | Satisfactoria | TypeScript y Vite. Se conserva el aviso previo sobre tamaño del paquete principal. |
| Inspección de capturas del ejemplo | Escritorio y móvil revisados | Solo registros ficticios; no son capturas de una nueva sesión en la PC del usuario. |

Casos agregados o corregidos: opción de orden reordenada; especificación antigua sin claves explícitas; identificadores que antes colisionaban; detalle de un dominio diferente al taller; conjunto sin registros; pestañas con flechas del teclado; anchura de 360 píxeles; conservación de descarga después de fallar una generación; inicio de sprint con historias sin estimar y sin responsables, guardado y recuperación al recargar.

Los logs y capturas están en [verificacion-html-sprints](verificacion-html-sprints/). En el ZIP se incluyen también bajo `verificacion`.

### Cobertura por sección

| Sección | Evidencia aportada del aplicativo del usuario | Verificación técnica disponible | Actividad pendiente en su instalación |
|---|---|---|---|
| Planes | Plan automotriz #1 y tres tareas | Contratos y flujo HTTP integrado | Confirmar el plan seleccionado al reiniciar la versión corregida. |
| Sesiones | IA-G6-001 cerrada | Registro, recuperación, evidencias y cierre | La captura corresponde a exploración automatizada; no sustituye participantes humanos. |
| Resultados | Dashboard y métricas iniciales | Indicadores SQL, filtros, errores y protección frente a respuestas antiguas | Comprobar visualmente los datos de su plan. |
| Evaluar una interfaz | Evaluación #1, matriz y propuesta antigua | Matriz, revisión, capturas, generación, versiones, HTML y descargas | Guardar una propuesta nueva con el código actualizado y revisar los criterios restantes. |
| SUS y SEQ | Respuestas y puntuaciones visibles | Validación, cálculo, persistencia y respuestas ausentes | Confirmar la procedencia de las respuestas; no se alteraron ni se agregaron respuestas humanas. |
| Revisión de IA | Tres hallazgos registrados | Revisión, privacidad, aprobación, descarte y recuperación | Revisar propuestas nuevas con el equipo. |
| Backlog | Tres historias sin estimar | Creación, edición, orden, filtros, origen e idempotencia | Acuerdo de puntos del equipo. |
| Sprints del producto | Sin responsables ni sprints | Estado vacío → estimación → responsable → planificación → tablero; suite existente comprueba activación, tareas, review, cierre y exportación | Registrar la planificación del equipo y sus seis tareas. |
| Comparar evaluaciones | Pantalla de comparación inicial | Equivalencias, resultados comparables y exportación | Realizar una evaluación posterior comparable; no se inventaron resultados finales. |
| Exportar informe | Pantallas de exportación aportadas | PDF/Markdown de resultados y Sprint Backlog, CSV de matriz | Descargar el backlog del sprint una vez registrado. |
| Guía de uso | Contenido del aplicativo | Sin cambios en su contenido en esta entrega | Recorrerla en su instalación. No se declara una nueva comprobación manual completa. |

**No se tomó control de la PC ni se registraron sprints en su base compartida desde este entorno.** Las pruebas automatizadas usan datos controlados. Tampoco se realizó una llamada con sus credenciales reales a Gemini. Un código probado y un módulo vacío son situaciones distintas: la planificación necesita registros del equipo, y las pruebas técnicas no demuestran que todas las funciones hayan sido utilizadas con usuarios reales.

## 3. Registrar el sprint del plan automotriz

Con el frontend y el backend actualizados, abra **Sprints del producto** y seleccione el plan automotriz. La propuesta preparada se conserva en [PLAN_MEJORAS_AUTOSOLUCION.json](PLAN_MEJORAS_AUTOSOLUCION.json).

1. En **Prepara el primer sprint**, acuerde y guarde los puntos de las historias. Para los títulos que aparecen en las capturas se propone esta distribución:

   | Historia | Prioridad | Puntos propuestos |
   |---|---|---|
   | Identificar la orden y orientar la consulta del diagnóstico | 1 | 3 |
   | Explicar el estado vacío del seguimiento y orientar la recuperación | 2 | 3 |
   | Distinguir coincidencias y facilitar la limpieza de filtros | 3 | 2 |

   Compruebe los títulos; los identificadores pueden cambiar si se recreó la base. No sobrescriba estimaciones ya acordadas sin revisarlas.

2. En **Responsables del producto**, agregue el alias acordado por el equipo, por ejemplo `Grupo 6`, si todavía no existe.
3. Pulse **Preparar con historias estimadas**. Revise las historias seleccionadas, el objetivo, la capacidad y las fechas. Como propuesta: capacidad 8 puntos, del 2 al 8 de diciembre de 2026. El formulario propone fechas a partir del día en que se abre; cámbielas a las que acuerde el equipo.
4. Pulse **Guardar planificación**. Recargue y compruebe que el sprint aparece en **Sprints guardados**.
5. Abra su tablero y registre estas seis tareas, asignando historia y responsable:

   | Historia | Tarea técnica 1 | Tarea técnica 2 |
   |---|---|---|
   | Diagnóstico | Etiquetar selector y mantener total no disponible sin selección | Verificar diagnóstico y evidencias con una orden de prueba accesible |
   | Seguimiento | Mostrar explicación del estado vacío y siguiente paso permitido al rol | Comprobar filtros sin coincidencias, conjunto vacío y error de carga conocido |
   | Búsqueda | Separar contador de coincidencias y total general | Implementar Limpiar filtros y comprobar recuperación del listado |

6. Recargue el tablero y descargue **Sprint Backlog Markdown** y **Sprint Backlog PDF**.
7. Active el sprint al iniciar el trabajo. Avance las tareas según el trabajo efectuado. La review, la retrospectiva y el cierre deben registrar entregas y comprobaciones reales.

## 4. Comprobar la nueva propuesta HTML

1. Abra la evaluación del plan, vaya a **Propuesta visual** y seleccione los problemas revisados.
2. Para una versión basada en las capturas, revise la privacidad y pulse **Generar nueva interfaz con Gemini**. Para una plantilla sin envío al proveedor, pulse **Crear nueva interfaz local**.
3. Espere el mensaje de nueva versión guardada. Compruebe origen, fecha y matriz fuente. Si aparece un error, la versión nueva no se guardó; el selector puede seguir mostrando una anterior.
4. En la versión seleccionada, recorra clientes, seguimiento y diagnóstico. Busque un dato inexistente, limpie filtros y seleccione OT-001/OT-002 en el ejemplo para comprobar que cambian el diagnóstico y su total.
5. Descargue **HTML de esta versión**, ábralo en el navegador y repita las acciones. Revise también el ancho móvil de 360 píxeles.
6. Compruebe el desplegable de alcance y las mejoras pendientes. La generación no cambia por sí sola el resultado de la matriz ni valida mejoras con participantes.

## 5. Publicación y merge

La rama se creó localmente antes de modificar código. No se publicó desde esta conexión: Git por terminal no dispone de autenticación para push y el conector devolvió HTTP 403, `Resource not accessible by integration`. No se creó un PR ni se modificó main.

El ZIP incluye `IMPORTAR_RAMA.ps1`. Importe la rama en su repositorio, ejecute las instrucciones de `LEEME_PRIMERO.md` y publique:

```powershell
git push -u origin fix/propuesta-html-y-recorrido-completo
```

Después abra un PR con destino `main` y origen `fix/propuesta-html-y-recorrido-completo`, o incorpórela primero a `develop` si mantienen ese flujo. Revise el resultado de GitHub Actions antes del merge. El paquete no hace merge automáticamente ni borra datos.
