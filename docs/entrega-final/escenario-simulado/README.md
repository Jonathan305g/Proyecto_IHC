# Escenario académico de demostración

**ESCENARIO SIMULADO — Datos sintéticos para demostración técnica. No corresponde a participantes reales.**

SIM-P01, SIM-P02 y SIM-P03 representan experiencia principiante, intermedia y avanzada. Sus observaciones, asistencia, errores, tiempos humanos hipotéticos, SEQ y diez respuestas SUS son elecciones técnicas deterministas. No hay personas identificables, grabaciones ni consentimientos firmados. El indicador de consentimiento del entorno es un estado ficticio para probar el flujo, no un documento humano.

Los datos fuente están en [datos-sinteticos.json](datos-sinteticos.json), [perfiles-ficticios.json](perfiles-ficticios.json) y [resultados-sinteticos.csv](resultados-sinteticos.csv). La construcción reproducible está en `scripts/entrega-final/datos-sinteticos.cjs`. Cada fase tiene tres sesiones y nueve resultados: tres tareas equivalentes por perfil, sin valores ausentes. El escenario posterior supone menores dificultades como hipótesis; no procede de una implementación ni de una nueva prueba con personas.

**ESCENARIO SIMULADO — Datos sintéticos para demostración técnica. No corresponde a participantes reales.**

| Indicador sintético | Inicial | Posterior |
| --- | ---: | ---: |
| Éxito autónomo | 66,67 % | 100 % |
| Éxito asistido | 22,22 % | 0 % |
| No completado | 11,11 % | 0 % |
| Tiempo global medio hipotético | 39,22 s | 17,89 s |
| Errores medios hipotéticos | 0,89 | 0,11 |
| SEQ medio sintético | 4,78 / 7 | 6,33 / 7 |
| SUS medio sintético | 58,33 / 100 | 86,67 / 100 |

Los porcentajes usan nueve resultados como denominador y categorías excluyentes. El tiempo global incluye el intento no completado y es la media de los nueve intentos; se distingue de los tiempos por categoría del Dashboard. Errores y SEQ usan nueve resultados. SUS se calcula por persona: sumar `respuesta−1` en los ítems impares y `5−respuesta` en los pares, multiplicar por 2,5 y promediar tres personas. No es porcentaje de éxito ni validación humana.

SUS individual inicial: 37,5; 62,5; 75. Posterior: 75; 85; 100. El cálculo independiente se contrasta con los cuestionarios y agregados que devuelve el backend real. [Comparación y gráficos](comparacion-y-graficos.html) incluye respuestas y tablas; [PDF](comparacion-y-graficos.pdf) permite presentarlo sin servidor.

Las carpetas `inicial/` y `posterior/` contienen indicadores, cuestionarios y matrices nativas PDF/Markdown/CSV. Las matrices son demostrativas: los criterios sin evidencia permanecen como no verificables; no se declara que la propuesta cumple por tener mejores números ficticios. El plan técnico real se encuentra en otra carpeta.

[Informe del Dashboard](informe-dashboard.pdf) y [Sprint Backlog](sprint-backlog.pdf) son exportaciones de sus rutas nativas. El [Product Backlog](product-backlog.pdf) se obtuvo de la API de historias y se maquetó con el renderizador PDF/Markdown existente. Los estados y ceremonias SCRUM se usan como ejemplo académico. Los archivos del Sprint Backlog representan la instantánea exportada que se identifica en su versión; el recorrido de navegador registra el cierre posterior. Los PNG muestran el aviso completo en pantalla. El modo IA demo está identificado en [su registro](analisis-ia-modo-demo.json); no contiene hallazgos de Gemini real.
