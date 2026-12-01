import { Link } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import '../evaluation.css'
export default function HelpPage() {
  return (
    <div className="evaluation-workspace">
      <PageHeader
        eyebrow="GUÍA DEL RECORRIDO"
        title="Qué hacer en cada paso"
        description="Desde la preparación de las tareas hasta la comprobación de una propuesta mejorada."
      />
      <section className="form-panel evaluation-form">
        <h2>Tu recorrido de evaluación</h2>
        <ol className="usage-journey">
          <li>
            <strong>Define el plan y sus tareas.</strong>
            <p>
              Indica qué interfaz se evaluará, quién la utiliza y qué objetivo debe lograr. Para
              cada tarea, escribe una consigna neutral y una condición observable de éxito.
            </p>
            <Link to="/planes">Abrir planes</Link>
          </li>
          <li>
            <strong>Registra las sesiones.</strong>
            <p>
              Usa códigos anónimos, registra el consentimiento e inicia las tareas. Guarda tiempos,
              errores, resultado y lo que realmente observaste. Cierra la sesión después de guardar
              todas las tareas.
            </p>
            <Link to="/sesiones">Abrir sesiones</Link>
          </li>
          <li>
            <strong>Consulta resultados y recoge la percepción.</strong>
            <p>
              Revisa el éxito, la ayuda, los tiempos y los errores. Registra SEQ después de cada
              tarea y SUS al finalizar la sesión; conserva vacíos los datos que no se recogieron.
            </p>
            <Link to="/instrumentos">Abrir SUS y SEQ</Link>
          </li>
          <li>
            <strong>Revisa la interfaz y define las mejoras.</strong>
            <p>
              Crea una evaluación, añade capturas y elige los criterios. Registra la evidencia y tu
              decisión en la matriz. Puedes pedir a IA una propuesta visual y corregirla antes de
              guardar la revisión.
            </p>
            <Link to="/evaluacion">Evaluar una interfaz</Link>
          </li>
          <li>
            <strong>Organiza los cambios y construye la propuesta.</strong>
            <p>
              Añade las mejoras revisadas al backlog y planifica el trabajo en un sprint. Genera una
              propuesta HTML desde los problemas guardados y recorre su vista previa.
            </p>
            <Link to="/backlog">Abrir backlog de mejoras</Link>
          </li>
          <li>
            <strong>Vuelve a comprobar y comunica.</strong>
            <p>
              Evalúa la nueva versión con tareas equivalentes, compara los resultados y exporta el
              informe junto a la matriz de mejoras.
            </p>
            <Link to="/comparacion">Comparar evaluaciones</Link>
          </li>
        </ol>
      </section>
      <section className="form-panel evaluation-form">
        <h2>Qué escribir en los campos</h2>
        <dl className="help-glossary">
          <div>
            <dt>Consigna neutral</dt>
            <dd>
              La necesidad que planteas al participante, sin indicar dónde pulsar. Ejemplo:
              “Necesitas una sala para estudiar mañana; encuentra una disponible”.
            </dd>
          </div>
          <div>
            <dt>Criterio de éxito de una tarea</dt>
            <dd>
              La condición que permite saber si se completó. Ejemplo: “La sala elegida coincide con
              la fecha, hora y capacidad solicitadas”.
            </dd>
          </div>
          <div>
            <dt>Observación</dt>
            <dd>Un hecho del recorrido: “Se necesitó orientación para encontrar Confirmar”.</dd>
          </div>
          <div>
            <dt>Evidencia</dt>
            <dd>
              Cómo comprobaste el hecho: tarea, resultado, captura, medición o recorrido de teclado.
            </dd>
          </div>
          <div>
            <dt>Cambio o mejora propuesta</dt>
            <dd>
              La modificación que responde al problema: “Destacar Confirmar al finalizar el
              formulario”.
            </dd>
          </div>
          <div>
            <dt>Criterio de aceptación de la mejora</dt>
            <dd>
              Cómo verificarás el cambio: “El botón Confirmar se identifica al terminar el
              formulario y puede activarse con Enter”.
            </dd>
          </div>
          <div>
            <dt>Falta evidencia para comprobarlo</dt>
            <dd>
              El criterio necesita una prueba que todavía no hiciste. Una captura no demuestra que
              un control funcione con teclado.
            </dd>
          </div>
          <div>
            <dt>Puntos y prioridad</dt>
            <dd>
              Los puntos expresan esfuerzo relativo. La prioridad indica el orden de atención: 1 es
              la más alta.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
