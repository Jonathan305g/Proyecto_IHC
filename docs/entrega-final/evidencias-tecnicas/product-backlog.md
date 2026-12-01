# Product Backlog — inspección técnica real

Derivado de inspección experta del login público. No representa participantes ni generación de Gemini.

## Historia \#1: AF-03: Explicar y declarar los campos obligatorios

Origen: evaluación \#1, criterio N05.

Correo y contraseña son exigidos por la validación personalizada, pero antes de enviar no muestran texto de obligatoriedad y no exponen required ni aria-required. Al validar, sí aparecen mensajes concretos y aria-invalid=true: esa parte funciona.



Mejora: Explicar antes del envío que ambos campos son obligatorios y declarar esa condición en el control, conservando los mensajes existentes y el foco al primer error.

Aceptación: La instrucción de obligatoriedad está visible antes de enviar y cada campo expone required o aria-required=true; los errores siguen identificándose con texto y aria-invalid.

Prioridad: 2; puntos: 2.

## Historia \#2: AF-02: Añadir ayuda contextual de acceso

Origen: evaluación \#1, criterio N10.

La pantalla de acceso inspeccionada no ofrece enlace o control de ayuda ni un recorrido de recuperación de acceso. No se inspeccionaron áreas privadas ni se afirma que el servicio carezca de recuperación por otros canales.



Mejora: Ofrecer ayuda contextual para problemas de acceso e indicar el canal autorizado; diseñar recuperación de cuenta con el responsable del sistema.

Aceptación: Existe una opción Ayuda de acceso operable por teclado, con instrucciones verificadas por el responsable y retorno al formulario sin pérdida de datos.

Prioridad: 2; puntos: 2.

## Historia \#3: AF-01: Hacer visible el foco de la acción principal

Origen: evaluación \#1, criterio A09.

El botón Iniciar sesión recibe :focus-visible pero su outline tiene ancho 0 y no se observa un indicador equivalente: borde, fondo, color, filtro y transformación conservan el mismo valor; la sombra es transparente.



Mejora: Añadir un contorno visible con separación y contraste suficiente a los botones principales cuando reciben foco por teclado.

Aceptación: Al llegar por Tab a Iniciar sesión, se distingue un contorno de al menos 2 px, sin recorte; comprobar también tema oscuro y móvil.

Prioridad: 1; puntos: 3.
