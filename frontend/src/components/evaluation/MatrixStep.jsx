import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import FormField from '../FormField.jsx'
import ConfirmModal from '../ConfirmModal.jsx'
import { evaluation } from '../../services/evaluation.js'
export const ESTADOS = {
  pendiente: 'Pendiente de revisar',
  cumple: 'Cumple en lo comprobado',
  no_cumple: 'Se encontró un problema',
  no_aplica: 'No aplica al alcance',
  no_verificable: 'Falta evidencia para comprobarlo',
}
const base = (f) => ({
  estado: f.estado,
  tarea_id: f.tarea_id || '',
  evidencia: f.evidencia,
  observacion: f.observacion,
  mejora: f.mejora,
  criterio_aceptacion: f.criterio_aceptacion,
  severidad: f.severidad,
  captura_ids: f.captura_ids,
  resultado_ids: f.resultado_ids,
})
export default function MatrixStep({ p, data, catalog, busy, dirty, run, onDirty }) {
  const [params, setParams] = useSearchParams(),
    [checked, setChecked] = useState([]),
    [privacy, setPrivacy] = useState(false),
    [custom, setCustom] = useState(false),
    key = useRef(crypto.randomUUID())
  const methods = [
    ...catalog.metodos.filter((m) => data.metodos.includes(m.codigo)),
    ...(data.filas.some((f) => f.definicion.metodo === 'personalizado')
      ? [{ codigo: 'personalizado', nombre: 'Criterios de clase añadidos' }]
      : []),
  ]
  const method = params.get('metodo') || methods[0]?.codigo,
    rows = data.filas.filter((f) => f.definicion.metodo === method),
    current = rows.find((f) => f.id === params.get('criterio')) || rows[0]
  useEffect(() => {
    setChecked([])
    setPrivacy(false)
    key.current = crypto.randomUUID()
  }, [p, data.id, method, data.version])
  const toggle = (id) => {
    setPrivacy(false)
    key.current = crypto.randomUUID()
    setChecked((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]))
  }
  const select = (k, value) =>
    setParams((old) => {
      const n = new URLSearchParams(old)
      n.set(k, value)
      if (k === 'metodo') n.delete('criterio')
      return n
    })
  async function analyze() {
    const r = await run(
      () =>
        evaluation.analizar(p, data.id, {
          version: data.version,
          solicitud_id: key.current,
          privacidad_confirmada: privacy,
          codigos: checked,
        }),
      'Propuestas visuales guardadas. Revisa cada criterio y registra tu decisión.'
    )
    if (r) setPrivacy(false)
    key.current = crypto.randomUUID()
  }
  return (
    <>
      <section className="form-panel evaluation-form">
        <h2>2. Matriz de evaluación</h2>
        <p>
          Revisa un criterio cada vez. Escribe qué observaste, con qué evidencia lo comprobaste y
          qué cambio permitiría resolverlo.
        </p>
        <label htmlFor="matrix-method">Método de evaluación</label>
        <select
          id="matrix-method"
          value={method || ''}
          disabled={busy}
          onChange={(e) => select('metodo', e.target.value)}
        >
          {methods.map((m) => (
            <option value={m.codigo} key={m.codigo}>
              {m.nombre}
            </option>
          ))}
        </select>
        <p className="field-hint">
          Una captura permite revisar elementos visibles. Las pruebas de teclado, tiempos, semántica
          y contraste necesitan evidencia adicional.
        </p>
        <div className="evaluation-stats">
          <article>
            <strong>
              {data.resumen.comprobados}/{data.resumen.aplicables}
            </strong>
            <span>Criterios comprobados</span>
          </article>
          <article>
            <strong>{data.resumen.no_cumple}</strong>
            <span>Problemas revisados</span>
          </article>
          <article>
            <strong>{data.resumen.pendiente + data.resumen.no_verificable}</strong>
            <span>Por revisar o comprobar</span>
          </article>
        </div>
      </section>
      <section className="form-panel evaluation-form" aria-label="Criterios del método">
        <h3>Criterios · selecciona uno para revisarlo</h3>
        <ul className="criterion-list">
          {rows.map((f) => (
            <li key={f.id}>
              <label className="criterion-choice">
                <input
                  type="checkbox"
                  checked={checked.includes(f.codigo)}
                  disabled={
                    busy ||
                    Boolean(f.historia_id) ||
                    (!checked.includes(f.codigo) && checked.length >= 10)
                  }
                  aria-label={`Incluir ${f.codigo} en análisis visual`}
                  onChange={() => toggle(f.codigo)}
                />
                <button
                  type="button"
                  className={current?.id === f.id ? 'criterion-current' : ''}
                  onClick={() => select('criterio', f.id)}
                  aria-pressed={current?.id === f.id}
                  disabled={busy}
                >
                  <strong>
                    {f.codigo} · {f.definicion.titulo}
                  </strong>
                  <span>
                    {ESTADOS[f.estado]}
                    {f.propuesta_ia ? ' · Tiene propuesta de IA' : ''}
                  </span>
                </button>
              </label>
            </li>
          ))}
        </ul>
        <details className="guided-details">
          <summary>Solicitar apoyo de IA con las capturas</summary>
          <p>
            Selecciona hasta diez criterios con sus casillas. La IA guardará propuestas para tu
            revisión; la matriz conserva tus decisiones humanas.
          </p>
          <p>
            {checked.length} criterios seleccionados · {data.capturas.length} capturas guardadas.
          </p>
          <label className="review-checkbox">
            <input
              type="checkbox"
              checked={privacy}
              disabled={busy || dirty}
              onChange={(e) => setPrivacy(e.target.checked)}
            />
            Revisé las capturas, los nombres y el contexto y confirmo que puedo enviarlos a Gemini.
          </label>
          <button
            className="button button-primary"
            disabled={busy || dirty || !privacy || !checked.length || !data.capturas.length}
            onClick={analyze}
          >
            {busy ? 'Analizando…' : 'Analizar criterios seleccionados'}
          </button>
          {!data.capturas.length && (
            <p className="field-hint">Primero agrega una captura en el paso 1.</p>
          )}
          {dirty && (
            <p className="field-hint">
              Guarda o descarta los cambios del criterio antes de solicitar otro análisis.
            </p>
          )}
        </details>
      </section>
      {current && !custom && (
        <RowEditor
          key={`${data.version}-${current.id}-${current.revisado_en}-${current.propuesta_ia?.propuesto_en}-${current.historia_id}`}
          p={p}
          data={data}
          row={current}
          busy={busy}
          run={run}
          onDirty={onDirty}
        />
      )}
      <button
        type="button"
        className="button button-outline"
        disabled={busy || dirty}
        onClick={() => setCustom(!custom)}
      >
        {custom ? 'Cerrar criterio adicional' : 'Añadir un criterio de clase'}
      </button>
      {custom && (
        <CustomCriterion
          data={data}
          p={p}
          run={run}
          busy={busy}
          onDone={() => {
            setCustom(false)
            onDirty(false)
          }}
          onDirty={onDirty}
        />
      )}
    </>
  )
}
function RowEditor({ p, data, row: f, busy, run, onDirty }) {
  const [draft, setDraft] = useState(() => base(f)),
    [dirty, setDirty] = useState(false),
    [confirm, setConfirm] = useState(false),
    [story, setStory] = useState({ titulo: f.definicion.titulo, puntos: 3, prioridad: 3 })
  const change = (k, value) => {
    setDraft((old) => ({ ...old, [k]: value }))
    setDirty(true)
    onDirty(true)
  }
  const useProposal = () => {
    const a = f.propuesta_ia
    setDraft((old) => ({
      ...old,
      estado: a.estado,
      observacion: a.observacion,
      mejora: a.mejora,
      severidad: a.severidad,
      captura_ids: a.captura_ids,
      evidencia: `Capturas revisadas: ${a.captura_ids.map((id) => data.capturas.find((c) => c.id === id)?.titulo || id).join(', ')}. ${a.observacion}`,
    }))
    setDirty(true)
    onDirty(true)
  }
  async function save(e) {
    e.preventDefault()
    await run(
      () =>
        evaluation.fila(p, data.id, f.id, {
          ...draft,
          tarea_id: draft.tarea_id || null,
          severidad: Number(draft.severidad),
          version: data.version,
        }),
      'Revisión guardada. La decisión humana ya forma parte de la matriz.'
    )
  }
  async function createStory() {
    const r = await run(
      () =>
        evaluation.historia(p, data.id, f.id, {
          version: data.version,
          ...story,
          puntos: Number(story.puntos),
          prioridad: Number(story.prioridad),
        }),
      'Historia añadida al backlog con su origen de evaluación.'
    )
    if (r) setConfirm(false)
  }
  const frozen = busy || Boolean(f.historia_id),
    problem = draft.estado === 'no_cumple'
  return (
    <section className="form-panel evaluation-form" aria-label={`Revisar criterio ${f.codigo}`}>
      <h2>
        {f.codigo} · {f.definicion.titulo}
      </h2>
      <p className="criterion-question">{f.definicion.pregunta}</p>
      <p>
        <strong>Evidencia que necesitas:</strong> {f.definicion.evidencia}
      </p>
      <p className="field-hint">Referencia: {f.definicion.fuente}</p>
      {f.propuesta_ia && (
        <details open className="ai-proposal">
          <summary>Propuesta visual de IA · pendiente de tu criterio</summary>
          <p>
            <strong>{ESTADOS[f.propuesta_ia.estado]}</strong>
          </p>
          <p>{f.propuesta_ia.observacion}</p>
          <p>{f.propuesta_ia.mejora}</p>
          <button
            type="button"
            className="button button-outline"
            disabled={frozen}
            onClick={useProposal}
          >
            Usar propuesta en el formulario
          </button>
          <p className="field-hint">Puedes corregir la propuesta antes de guardar tu revisión.</p>
        </details>
      )}
      <form onSubmit={save}>
        <fieldset disabled={frozen}>
          <FormField
            id="criterion-state"
            label="Resultado de tu revisión"
            help="Usa “Falta evidencia” cuando todavía no puedas comprobar el criterio."
          >
            <select
              value={draft.estado}
              onChange={(e) => {
                change('estado', e.target.value)
                if (e.target.value !== 'no_cumple') change('severidad', 0)
              }}
            >
              {Object.entries(ESTADOS).map(([v, l]) => (
                <option value={v} key={v}>
                  {l}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            id="criterion-task"
            label="Tarea relacionada"
            optional
            help="Vincula el criterio con una tarea del plan si corresponde."
          >
            <select
              value={draft.tarea_id}
              onChange={(e) => {
                change('tarea_id', e.target.value)
                change('resultado_ids', [])
              }}
            >
              <option value="">Criterio general de la interfaz</option>
              {data.tareas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.titulo}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            id="criterion-evidence"
            label="Evidencia o justificación"
            optional={draft.estado === 'pendiente'}
            help="Explica cómo lo comprobaste o qué falta para comprobarlo."
            example="Al recorrer el formulario con Tab, el foco no se ve en Confirmar."
          >
            <textarea
              maxLength={2000}
              value={draft.evidencia}
              onChange={(e) => change('evidencia', e.target.value)}
            />
          </FormField>
          {data.capturas.length > 0 && (
            <fieldset>
              <legend>Capturas que sustentan la revisión · opcional</legend>
              {data.capturas.map((c) => (
                <label className="review-checkbox" key={c.id}>
                  <input
                    type="checkbox"
                    checked={draft.captura_ids.includes(c.id)}
                    onChange={(e) =>
                      change(
                        'captura_ids',
                        e.target.checked
                          ? [...draft.captura_ids, c.id]
                          : draft.captura_ids.filter((id) => id !== c.id)
                      )
                    }
                  />
                  {c.titulo}
                </label>
              ))}
            </fieldset>
          )}
          {data.resultados.length > 0 && (
            <details>
              <summary>Vincular resultados de sesiones cerradas · opcional</summary>
              {data.resultados
                .filter((r) => !draft.tarea_id || r.tarea_id === draft.tarea_id)
                .map((r) => (
                  <label className="review-checkbox" key={r.id}>
                    <input
                      type="checkbox"
                      checked={draft.resultado_ids.includes(r.id)}
                      onChange={(e) =>
                        change(
                          'resultado_ids',
                          e.target.checked
                            ? [...draft.resultado_ids, r.id]
                            : draft.resultado_ids.filter((id) => id !== r.id)
                        )
                      }
                    />
                    Resultado #{r.id} · {r.titulo}
                  </label>
                ))}
            </details>
          )}
          <FormField
            id="criterion-observation"
            label="Qué observaste"
            optional={!problem}
            help="Describe el comportamiento o la dificultad concreta, sin atribuir culpas a la persona."
            example="El participante necesitó ayuda para encontrar Confirmar."
          >
            <textarea
              maxLength={2000}
              value={draft.observacion}
              onChange={(e) => change('observacion', e.target.value)}
            />
          </FormField>
          <FormField
            id="criterion-improvement"
            label="Cambio propuesto"
            optional={!problem}
            help="Explica qué cambiarías en la interfaz para resolver la observación."
            example="Ubicar Confirmar junto al resumen de la reserva y destacarlo como acción principal."
          >
            <textarea
              maxLength={2000}
              value={draft.mejora}
              onChange={(e) => change('mejora', e.target.value)}
            />
          </FormField>
          <FormField
            id="criterion-acceptance"
            label="Cómo comprobarás la mejora"
            optional={!problem}
            help="Escribe un resultado observable. Este criterio se utilizará en la historia y en la propuesta visual."
            example="El botón Confirmar se identifica al terminar el formulario y se alcanza mediante Tab."
          >
            <textarea
              maxLength={2000}
              value={draft.criterio_aceptacion}
              onChange={(e) => change('criterio_aceptacion', e.target.value)}
            />
          </FormField>
          <FormField
            id="criterion-severity"
            label="Impacto del problema"
            optional={!problem}
            help="Valora el efecto observado en la tarea; utiliza 0 cuando no registras un problema."
          >
            <select
              value={draft.severidad}
              disabled={!problem}
              onChange={(e) => change('severidad', Number(e.target.value))}
            >
              {[
                '0 · Sin problema registrado',
                '1 · Cosmético',
                '2 · Dificultad menor',
                '3 · Dificultad grave',
                '4 · Bloqueo crítico observado',
              ].map((l, i) => (
                <option key={i} value={i}>
                  {l}
                </option>
              ))}
            </select>
          </FormField>
        </fieldset>
        {!f.historia_id && (
          <div className="form-actions">
            <button className="button button-primary" disabled={busy || !dirty}>
              {busy ? 'Guardando…' : 'Guardar revisión del criterio'}
            </button>
            <button
              type="button"
              className="button button-outline"
              disabled={busy || !dirty}
              onClick={() => {
                setDraft(base(f))
                setDirty(false)
                onDirty(false)
              }}
            >
              Descartar cambios del criterio
            </button>
          </div>
        )}
      </form>
      {f.historia_id ? (
        <p className="notice">
          Revisión incorporada al backlog.{' '}
          <Link to={`/historias/${f.historia_id}?plan_id=${p}`}>Ver historia #{f.historia_id}</Link>
        </p>
      ) : (
        f.estado === 'no_cumple' &&
        f.revisado_en && (
          <details className="guided-details">
            <summary>Incorporar esta mejora al backlog</summary>
            <p>
              Se creará una historia vinculada al criterio {f.codigo}. Estima su esfuerzo y
              prioridad.
            </p>
            <FormField
              id="matrix-story-title"
              label="Título de la historia"
              help="Usa una acción breve que describa la mejora."
            >
              <input
                value={story.titulo}
                maxLength={180}
                onChange={(e) => setStory((s) => ({ ...s, titulo: e.target.value }))}
              />
            </FormField>
            <div className="form-row">
              <FormField
                id="matrix-story-points"
                label="Puntos de esfuerzo"
                help="Estimación relativa; no equivale a horas."
              >
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={story.puntos}
                  onChange={(e) => setStory((s) => ({ ...s, puntos: e.target.value }))}
                />
              </FormField>
              <FormField
                id="matrix-story-priority"
                label="Prioridad"
                help="1 es la prioridad más alta y 5 la más baja."
              >
                <select
                  value={story.prioridad}
                  onChange={(e) => setStory((s) => ({ ...s, prioridad: e.target.value }))}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <button
              type="button"
              className="button button-primary"
              disabled={
                busy ||
                dirty ||
                !story.titulo.trim() ||
                Number(story.puntos) < 1 ||
                Number(story.puntos) > 100
              }
              onClick={() => setConfirm(true)}
            >
              Crear historia con esta mejora
            </button>
          </details>
        )
      )}
      <ConfirmModal
        isOpen={confirm}
        title="Crear historia de mejora"
        message="Se añadirá al backlog la mejora revisada, con su criterio de aceptación y el vínculo a esta evaluación."
        confirmText="Confirmar y crear historia"
        busy={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={createStory}
      />
    </section>
  )
}
function CustomCriterion({ p, data, run, busy, onDone, onDirty }) {
  const [d, setD] = useState({
    titulo: '',
    pregunta: '',
    evidencia: '',
    fuente: '',
    comprobacion: 'interaccion',
  })
  return (
    <form
      className="form-panel evaluation-form"
      onSubmit={async (e) => {
        e.preventDefault()
        const ok = await run(
          () => evaluation.personalizado(p, data.id, { version: data.version, ...d }),
          'Criterio de clase añadido a la matriz.'
        )
        if (ok) onDone()
      }}
    >
      <h3>Criterio adicional del examen o de clase</h3>
      <fieldset disabled={busy}>
        {[
          ['titulo', 'Nombre del criterio', 'Qué principio vas a comprobar.'],
          [
            'pregunta',
            'Pregunta de evaluación',
            'Pregunta concreta que responderás al revisar la interfaz.',
          ],
          ['evidencia', 'Evidencia requerida', 'Qué prueba, medida o captura necesitas.'],
          [
            'fuente',
            'Método o referencia de clase',
            'Nombre del método y referencia del material.',
          ],
        ].map(([key, label, help]) => (
          <FormField id={`custom-${key}`} key={key} label={label} help={help}>
            <input
              maxLength={key === 'titulo' ? 180 : key === 'fuente' ? 500 : 1000}
              value={d[key]}
              onChange={(e) => {
                onDirty(true)
                setD((old) => ({ ...old, [key]: e.target.value }))
              }}
            />
          </FormField>
        ))}
        <FormField
          id="custom-check"
          label="Tipo de comprobación"
          help="Permite distinguir lo visible de lo que necesita una prueba o medida."
        >
          <select
            value={d.comprobacion}
            onChange={(e) => setD((old) => ({ ...old, comprobacion: e.target.value }))}
          >
            <option value="visual">Visible en una captura</option>
            <option value="interaccion">Necesita una prueba de interacción</option>
            <option value="medicion">Necesita una medición o cuestionario</option>
          </select>
        </FormField>
        <div className="form-actions">
          <button className="button button-primary">Guardar criterio adicional</button>
          <button type="button" className="button button-outline" onClick={onDone}>
            Descartar criterio adicional
          </button>
        </div>
      </fieldset>
    </form>
  )
}
