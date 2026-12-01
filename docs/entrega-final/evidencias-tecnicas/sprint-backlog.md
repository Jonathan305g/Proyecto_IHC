# Sprint Backlog

Plan \#1 · Sprint \#1 · Versión 7

Propuesta técnica del login

Objetivo: Revisar foco, ayuda y obligatoriedad. Sin validación humana ni generación Gemini acreditada.

Fechas: 2026-11-30 / 2026-12-01

Estado: planificado. Capacidad: 20 puntos.

Incluye las historias seleccionadas y sus tareas técnicas guardadas. La prioridad es la vigente en el Product Backlog al descargar (1 es la más alta). Las sugerencias de IA sin incorporar no forman parte del compromiso. Revisa los textos antes de compartirlos.

## Historia \#1: AF-03: Explicar y declarar los campos obligatorios

Origen: evaluación \#1, criterio N05.

Correo y contraseña son exigidos por la validación personalizada, pero antes de enviar no muestran texto de obligatoriedad y no exponen required ni aria-required. Al validar, sí aparecen mensajes concretos y aria-invalid=true: esa parte funciona.



Mejora: Explicar antes del envío que ambos campos son obligatorios y declarar esa condición en el control, conservando los mensajes existentes y el foco al primer error.

Criterio de aceptación: La instrucción de obligatoriedad está visible antes de enviar y cada campo expone required o aria-required=true; los errores siguen identificándose con texto y aria-invalid.

Prioridad vigente: 2. Puntos: 2. Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#1: Implementar y revisar: AF-03: Explicar y declarar los campos obligatorios

Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#2: Verificar criterio por teclado y a 360 px; conservar evidencia

Estado: pendiente. Responsable: Equipo de revisión técnica.

## Historia \#2: AF-02: Añadir ayuda contextual de acceso

Origen: evaluación \#1, criterio N10.

La pantalla de acceso inspeccionada no ofrece enlace o control de ayuda ni un recorrido de recuperación de acceso. No se inspeccionaron áreas privadas ni se afirma que el servicio carezca de recuperación por otros canales.



Mejora: Ofrecer ayuda contextual para problemas de acceso e indicar el canal autorizado; diseñar recuperación de cuenta con el responsable del sistema.

Criterio de aceptación: Existe una opción Ayuda de acceso operable por teclado, con instrucciones verificadas por el responsable y retorno al formulario sin pérdida de datos.

Prioridad vigente: 2. Puntos: 2. Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#3: Implementar y revisar: AF-02: Añadir ayuda contextual de acceso

Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#4: Verificar criterio por teclado y a 360 px; conservar evidencia

Estado: pendiente. Responsable: Equipo de revisión técnica.

## Historia \#3: AF-01: Hacer visible el foco de la acción principal

Origen: evaluación \#1, criterio A09.

El botón Iniciar sesión recibe :focus-visible pero su outline tiene ancho 0 y no se observa un indicador equivalente: borde, fondo, color, filtro y transformación conservan el mismo valor; la sombra es transparente.



Mejora: Añadir un contorno visible con separación y contraste suficiente a los botones principales cuando reciben foco por teclado.

Criterio de aceptación: Al llegar por Tab a Iniciar sesión, se distingue un contorno de al menos 2 px, sin recorte; comprobar también tema oscuro y móvil.

Prioridad vigente: 1. Puntos: 3. Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#5: Implementar y revisar: AF-01: Hacer visible el foco de la acción principal

Estado: pendiente. Responsable: Equipo de revisión técnica.

Tarea \#6: Verificar criterio por teclado y a 360 px; conservar evidencia

Estado: pendiente. Responsable: Equipo de revisión técnica.

Generado: 2026-12-01T03:47:14.196Z
