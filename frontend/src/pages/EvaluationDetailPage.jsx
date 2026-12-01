import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import UnsavedChangesGuard from '../components/UnsavedChangesGuard.jsx'
import InterfaceStep from '../components/evaluation/InterfaceStep.jsx'
import MatrixStep from '../components/evaluation/MatrixStep.jsx'
import ProposalStep from '../components/evaluation/ProposalStep.jsx'
import { InstrumentsPanel } from './InstrumentsPage.jsx'
import { evaluation } from '../services/evaluation.js'
import '../evaluation.css'
const steps = ['Interfaz', 'Matriz y mejoras', 'SUS y SEQ', 'Propuesta visual', 'Informe']
export default function EvaluationDetailPage() {
  const { id } = useParams(),
    [params] = useSearchParams(),
    p = params.get('plan_id') || '',
    step = Number(params.get('paso') || 1)
  const [data, setData] = useState(null),
    [catalog, setCatalog] = useState(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [tick, setTick] = useState(0),
    lock = useRef(false),
    scope = useRef('')
  scope.current = `${p}/${id}`
  useEffect(() => {
    let active = true
    setData(null)
    setError('')
    setMessage('')
    setDirty(false)
    if (p)
      Promise.all([evaluation.detalle(p, id), evaluation.catalogo()])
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
  }, [p, id, tick])
  async function run(action, success) {
    if (lock.current) return false
    const key = `${p}/${id}`
    lock.current = true
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await action()
      const next = result?.filas ? result : await evaluation.detalle(p, id)
      if (scope.current === key) {
        setData(next)
        setDirty(false)
        setMessage(success)
      }
      return result ?? true
    } catch (e) {
      if (scope.current === key)
        setError(`${e.message} Tus revisiones guardadas permanecen disponibles.`)
      return false
    } finally {
      lock.current = false
      if (scope.current === key) setBusy(false)
    }
  }
  const current = data?.id === id && data?.plan_id === p ? data : null
  return (
    <div className="evaluation-workspace">
      <PageHeader
        eyebrow="DEL DIAGNÓSTICO A LA PROPUESTA"
        title={current?.nombre || 'Evaluación de interfaz'}
        description="Completa el recorrido con evidencias, revisa las mejoras y construye una propuesta que puedas volver a evaluar."
        action={
          <Link className="button button-outline" to={`/evaluacion?plan_id=${p}`}>
            Volver a evaluaciones
          </Link>
        }
      />
      {!p && (
        <p className="notice">
          Selecciona una evaluación desde <Link to="/evaluacion">Evaluar una interfaz</Link>.
        </p>
      )}
      {current && (
        <>
          <nav aria-label="Pasos de la evaluación">
            <ol className="evaluation-steps">
              {steps.map((s, i) => {
                const next = new URLSearchParams(params)
                next.set('paso', String(i + 1))
                return (
                  <li key={s}>
                    <Link
                      to={`?${next}`}
                      aria-current={step === i + 1 ? 'step' : undefined}
                      aria-disabled={busy}
                      onClick={(e) => busy && e.preventDefault()}
                    >
                      <span>{i + 1}</span>
                      {s}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </nav>
          <div className="evaluation-status">
            <span>
              Evaluación #{id} · Versión guardada {current.version}
            </span>
            <button
              className="button button-outline button-sm"
              disabled={busy || dirty}
              onClick={() => setTick((n) => n + 1)}
            >
              Actualizar datos
            </button>
          </div>
        </>
      )}
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {busy && (
        <p className="notice" role="status">
          Procesando la solicitud. Espera la confirmación antes de continuar.
        </p>
      )}
      {!current && p && !error && <p role="status">Cargando la evaluación…</p>}
      {current && catalog && (
        <>
          {step === 1 && (
            <InterfaceStep
              p={p}
              data={current}
              busy={busy}
              dirty={dirty}
              run={run}
              onDirty={setDirty}
            />
          )}
          {step === 2 && (
            <MatrixStep
              p={p}
              data={current}
              catalog={catalog}
              busy={busy}
              dirty={dirty}
              run={run}
              onDirty={setDirty}
            />
          )}
          {step === 3 && (
            <>
              <h2>3. Percepción después de las tareas</h2>
              <InstrumentsPanel planId={p} />
            </>
          )}
          {step === 4 && <ProposalStep p={p} data={current} busy={busy} run={run} />}
          {step === 5 && (
            <section className="form-panel evaluation-form">
              <h2>5. Exportar la evaluación y sus mejoras</h2>
              <p>
                La matriz muestra el estado de todos los criterios. El detalle de mejoras incluye
                tus revisiones guardadas; las propuestas de IA sin revisar permanecen como
                borradores.
              </p>
              <div className="evaluation-stats">
                <article>
                  <strong>{current.resumen.comprobados}</strong>
                  <span>Criterios comprobados</span>
                </article>
                <article>
                  <strong>{current.resumen.no_cumple}</strong>
                  <span>Problemas registrados</span>
                </article>
                <article>
                  <strong>{current.prototipos.length}</strong>
                  <span>Propuestas visuales guardadas</span>
                </article>
              </div>
              <p>
                El informe de esta evaluación incluye SUS y SEQ de las sesiones cerradas de todo el
                plan. Para filtrar los resultados de tareas por período, utiliza el informe de
                resultados.
              </p>
              <div className="form-actions">
                {[
                  ['pdf', 'Descargar evaluación PDF'],
                  ['markdown', 'Descargar evaluación Markdown'],
                  ['csv', 'Descargar matriz CSV'],
                ].map(([format, label]) => (
                  <button
                    className="button button-primary"
                    key={format}
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => evaluation.descargar(p, id, format),
                        'Descarga de evaluación preparada.'
                      )
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Link to={`/informes?plan_id=${p}`}>
                Abrir el informe de resultados y comparación
              </Link>
              <p className="field-hint">
                El CSV utiliza punto y coma y codificación UTF-8 para facilitar su apertura en
                Excel.
              </p>
            </section>
          )}
          {![1, 2, 3, 4, 5].includes(step) && (
            <p className="notice">Elige un paso del recorrido para continuar.</p>
          )}
        </>
      )}
      {step !== 3 && <UnsavedChangesGuard dirty={dirty} busy={busy} />}
    </div>
  )
}
