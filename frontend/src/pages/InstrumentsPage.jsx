import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import PlanPicker from '../components/PlanPicker.jsx'
import UnsavedChangesGuard from '../components/UnsavedChangesGuard.jsx'
import { evaluation } from '../services/evaluation.js'
import '../evaluation.css'
const fmt = (x) =>
  x == null ? 'Sin datos' : new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 }).format(x)
export function InstrumentsPanel({ planId: p }) {
  const [data, setData] = useState(null),
    [catalog, setCatalog] = useState(null),
    [sessionId, setSessionId] = useState(''),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    lock = useRef(false)
  useEffect(() => {
    let active = true
    setData(null)
    setDirty(false)
    setSessionId('')
    setError('')
    setMessage('')
    if (p)
      Promise.all([evaluation.cuestionarios(p), evaluation.catalogo()])
        .then(([d, c]) => {
          if (active) {
            setData(d)
            setCatalog(c)
          }
        })
        .catch((e) => active && setError(e.message))
    return () => {
      active = false
    }
  }, [p])
  const session = data?.sesiones.find((s) => s.id === sessionId)
  async function save(body) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    setMessage('')
    try {
      setData(await evaluation.guardarCuestionario(p, sessionId, body))
      setDirty(false)
      setMessage('Cuestionario guardado. Las respuestas ausentes siguen pendientes.')
    } catch (e) {
      setError(e.message)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <section className="instrument-panel">
      <div className="workflow-banner">
        <strong>Recoge lo que responde cada participante</strong>
        <p>
          SEQ se registra después de intentar cada tarea. SUS se responde una vez cerrada la sesión.
          Deja en blanco las respuestas que todavía no se han recogido.
        </p>
      </div>
      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {!data && p && !error && <p role="status">Cargando cuestionarios…</p>}
      {data && catalog && (
        <>
          <div className="evaluation-stats">
            <article>
              <strong>{data.resumen.sus_n}</strong>
              <span>SUS completos · media {fmt(data.resumen.sus_promedio)}/100</span>
            </article>
            <article>
              <strong>{data.resumen.seq_n}</strong>
              <span>Respuestas SEQ · media {fmt(data.resumen.seq_promedio)}/7</span>
            </article>
          </div>
          <p className="field-hint">
            El resumen utiliza las sesiones cerradas de este plan. SUS se expresa en puntos sobre
            100; SEQ en una escala de 1 a 7.
          </p>
          {!data.sesiones.length ? (
            <p className="notice">
              Inicia una sesión con consentimiento y registra los resultados de las tareas para
              recoger los cuestionarios. <Link to="/sesiones">Ir a sesiones</Link>
            </p>
          ) : (
            <div className="form-panel evaluation-form">
              <label htmlFor="instrument-session">Sesión del participante</label>
              <select
                id="instrument-session"
                disabled={busy || dirty}
                value={sessionId}
                onChange={(e) => {
                  setSessionId(e.target.value)
                  setMessage('')
                }}
              >
                <option value="">Selecciona una sesión</option>
                {data.sesiones.map((s) => (
                  <option value={s.id} key={s.id}>
                    #{s.id} · {s.participante_codigo} ·{' '}
                    {s.estado === 'cerrada' ? 'Cerrada' : 'En curso'}
                  </option>
                ))}
              </select>
              {dirty && (
                <p role="status">Guarda o descarta los cambios antes de cambiar de sesión.</p>
              )}
            </div>
          )}
          {session && (
            <Questionnaire
              key={`${p}-${session.id}-${session.version}`}
              session={session}
              tasks={data.resultados.filter((r) => r.sesion_id === session.id)}
              questions={catalog.sus_preguntas}
              busy={busy}
              onSave={save}
              onDirty={setDirty}
            />
          )}
        </>
      )}
      <UnsavedChangesGuard dirty={dirty} busy={busy} />
    </section>
  )
}
function Questionnaire({ session, tasks, questions, busy, onSave, onDirty }) {
  const [sus, setSus] = useState(session.sus),
    [seq, setSeq] = useState(
      Object.fromEntries(session.seq.map((x) => [x.tarea_id, x.puntuacion]))
    ),
    [touched, setTouched] = useState(false)
  const change = () => {
      setTouched(true)
      onDirty(true)
    },
    answered = sus.filter((x) => x !== null).length
  return (
    <form
      className="form-panel evaluation-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({
          version: session.version,
          sus,
          seq: Object.entries(seq)
            .filter(([, n]) => n !== '')
            .map(([tarea_id, puntuacion]) => ({ tarea_id, puntuacion: Number(puntuacion) })),
        })
      }}
    >
      <h2>Respuestas de {session.participante_codigo}</h2>
      <fieldset disabled={busy}>
        <legend>Facilidad por tarea · SEQ</legend>
        <p>En general, ¿qué tan difícil o fácil te resultó completar esta tarea?</p>
        <p className="field-hint">
          1 significa muy difícil y 7 muy fácil. Registra la respuesta del participante después de
          cada intento.
        </p>
        {!tasks.length && <p>Todavía no hay resultados guardados para esta sesión.</p>}
        {tasks.map((t) => (
          <div className="guided-field" key={t.tarea_id}>
            <label htmlFor={`seq-${t.tarea_id}`}>{t.titulo}</label>
            <select
              id={`seq-${t.tarea_id}`}
              value={seq[t.tarea_id] ?? ''}
              onChange={(e) => {
                change()
                setSeq((old) => ({ ...old, [t.tarea_id]: e.target.value }))
              }}
            >
              <option value="">Sin respuesta recogida</option>
              {Array.from({ length: 7 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                  {i === 0 ? ' · Muy difícil' : i === 6 ? ' · Muy fácil' : ''}
                </option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>
      <fieldset disabled={busy || session.estado !== 'cerrada'}>
        <legend>Usabilidad percibida · SUS</legend>
        <p>
          Indica el acuerdo con cada afirmación: 1 totalmente en desacuerdo; 5 totalmente de
          acuerdo.
        </p>
        {session.estado !== 'cerrada' && (
          <p className="notice">
            Cierra la sesión para recoger SUS después del recorrido completo.
          </p>
        )}
        {questions.map((q, i) => (
          <div className="guided-field" key={i}>
            <label htmlFor={`sus-${i}`}>
              {i + 1}. {q}
            </label>
            <select
              id={`sus-${i}`}
              value={sus[i] ?? ''}
              onChange={(e) => {
                change()
                setSus((old) =>
                  old.map((n, j) =>
                    j === i ? (e.target.value === '' ? null : Number(e.target.value)) : n
                  )
                )
              }}
            >
              <option value="">Sin respuesta recogida</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                  {n === 1
                    ? ' · Totalmente en desacuerdo'
                    : n === 5
                      ? ' · Totalmente de acuerdo'
                      : ''}
                </option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>
      <p role="status">
        SUS: {answered} de 10 respuestas.{' '}
        {answered < 10
          ? 'La puntuación se calculará cuando esté completo.'
          : `Puntuación: ${sus.reduce((sum, n, i) => sum + (i % 2 ? 5 - n : n - 1), 0) * 2.5}/100.`}
      </p>
      <div className="form-actions">
        <button className="button button-primary" disabled={busy || !touched}>
          {busy ? 'Guardando…' : 'Guardar respuestas recogidas'}
        </button>
        <button
          type="button"
          className="button button-outline"
          disabled={busy || !touched}
          onClick={() => {
            setSus(session.sus)
            setSeq(Object.fromEntries(session.seq.map((x) => [x.tarea_id, x.puntuacion])))
            setTouched(false)
            onDirty(false)
          }}
        >
          Descartar cambios
        </button>
      </div>
    </form>
  )
}
export default function InstrumentsPage() {
  const [params, setParams] = useSearchParams(),
    p = params.get('plan_id') || ''
  return (
    <div className="evaluation-workspace">
      <PageHeader
        eyebrow="PERCEPCIÓN DE LOS PARTICIPANTES"
        title="Cuestionarios SUS y SEQ"
        description="Registra las respuestas por sesión y consulta sus puntuaciones sin completar datos ausentes."
      />
      <PlanPicker value={p} onChange={(value) => setParams({ plan_id: value })} />
      {p ? (
        <InstrumentsPanel planId={p} />
      ) : (
        <p className="notice">Selecciona el plan de las sesiones que vas a consultar.</p>
      )}
    </div>
  )
}
