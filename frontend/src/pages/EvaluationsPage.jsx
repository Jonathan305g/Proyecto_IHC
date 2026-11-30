import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate, useSearchParams } from 'react-router'
import PageHeader from '../components/PageHeader.jsx'
import PlanPicker from '../components/PlanPicker.jsx'
import FormField from '../components/FormField.jsx'
import UnsavedChangesGuard from '../components/UnsavedChangesGuard.jsx'
import { evaluation } from '../services/evaluation.js'
import '../evaluation.css'

export default function EvaluationsPage() {
  const [params, setParams] = useSearchParams(),
    p = params.get('plan_id') || '',
    navigate = useNavigate()
  const [catalog, setCatalog] = useState(null),
    [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [creating, setCreating] = useState(false),
    [tick, setTick] = useState(0)
  const [draft, setDraft] = useState({
      nombre: '',
      interfaz: '',
      contexto: '',
      referencia: '',
      metodos: ['nielsen', 'accesibilidad', 'gestalt'],
    }),
    key = useRef(crypto.randomUUID()),
    lock = useRef(false)
  const dirty =
    creating && Boolean(draft.nombre || draft.interfaz || draft.contexto || draft.referencia)
  useEffect(() => {
    let active = true
    Promise.all([evaluation.catalogo(), p ? evaluation.listar(p) : Promise.resolve([])])
      .then(([catalog, items]) => {
        if (active) {
          setCatalog(catalog)
          setData({ p, items })
        }
      })
      .catch((e) => active && setError(e.message))
    return () => {
      active = false
    }
  }, [p, tick])
  const current = data?.p === p ? data : null
  const change = (k, v) => setDraft((old) => ({ ...old, [k]: v }))
  async function create(e) {
    e.preventDefault()
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      const s = await evaluation.crear(p, { ...draft, solicitud_id: key.current })
      flushSync(() => setCreating(false))
      navigate(`/evaluacion/${s.id}?plan_id=${p}&paso=1`)
    } catch (e) {
      setError(e.message)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <div className="evaluation-workspace">
      <PageHeader
        eyebrow="EVALUACIÓN DE INTERFACES"
        title="Evaluar una interfaz"
        description="Reúne la interfaz, los criterios y las observaciones para definir mejoras verificables."
        action={
          <Link className="button button-outline" to="/ayuda">
            Cómo realizar una evaluación
          </Link>
        }
      />
      <div className="workflow-banner">
        <strong>¿Por dónde empezar?</strong>
        <p>
          Selecciona el plan que contiene tus tareas. Crea una evaluación para revisar sus pantallas
          y construir la matriz de mejoras.
        </p>
      </div>
      <PlanPicker
        value={p}
        disabled={busy || creating}
        onChange={(value) => {
          setParams({ plan_id: value })
          key.current = crypto.randomUUID()
          setError('')
        }}
      />
      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}
      {!p && (
        <p className="notice">
          Primero elige un plan. Si todavía no tienes uno,{' '}
          <Link to="/planes/nuevo">crea un plan de prueba</Link>.
        </p>
      )}
      {p && !current && !error && <p role="status">Cargando evaluaciones…</p>}
      {p && current && catalog && (
        <>
          <div className="form-actions">
            <button
              className="button button-primary"
              disabled={busy || creating}
              onClick={() => {
                setCreating(true)
                key.current = crypto.randomUUID()
              }}
            >
              Nueva evaluación de interfaz
            </button>
            <button
              className="button button-outline"
              disabled={busy || creating}
              onClick={() => {
                setError('')
                setTick((n) => n + 1)
              }}
            >
              Actualizar lista
            </button>
          </div>
          {creating && (
            <form className="form-panel evaluation-form" onSubmit={create}>
              <h2>Define qué vas a revisar</h2>
              <p>
                Los campos marcados como obligatorios permiten situar los hallazgos en su contexto.
              </p>
              <fieldset disabled={busy}>
                <FormField
                  id="eval-nombre"
                  label="Nombre de la evaluación"
                  help="Un nombre que permita distinguir esta revisión de otras versiones."
                  example="Revisión del formulario de reservas · versión A"
                >
                  <input
                    maxLength={180}
                    value={draft.nombre}
                    onChange={(e) => change('nombre', e.target.value)}
                  />
                </FormField>
                <FormField
                  id="eval-interfaz"
                  label="Interfaz o pantalla evaluada"
                  help="Indica el producto y la pantalla que observarás."
                  example="Portal de biblioteca · Confirmar reserva"
                >
                  <input
                    maxLength={180}
                    value={draft.interfaz}
                    onChange={(e) => change('interfaz', e.target.value)}
                  />
                </FormField>
                <FormField
                  id="eval-contexto"
                  label="Personas, objetivo y contexto de uso"
                  help="Describe quién utiliza la interfaz, qué necesita hacer y con qué dispositivo."
                  example="Estudiantes que reservan una sala desde un teléfono móvil."
                >
                  <textarea
                    maxLength={3000}
                    value={draft.contexto}
                    onChange={(e) => change('contexto', e.target.value)}
                  />
                </FormField>
                <FormField
                  id="eval-referencia"
                  label="Enlace de referencia"
                  optional
                  help="Puedes guardar la dirección pública del producto o prototipo. Para que Gemini vea la interfaz, añadirás sus capturas en el siguiente paso."
                  example="https://ejemplo.edu/reservas"
                >
                  <input
                    type="url"
                    maxLength={1000}
                    value={draft.referencia}
                    onChange={(e) => change('referencia', e.target.value)}
                  />
                </FormField>
                <fieldset className="method-options">
                  <legend>Métodos que vas a aplicar · selecciona al menos uno</legend>
                  {catalog.metodos.map((m) => (
                    <label className="method-option" key={m.codigo}>
                      <input
                        type="checkbox"
                        checked={draft.metodos.includes(m.codigo)}
                        onChange={(e) =>
                          change(
                            'metodos',
                            e.target.checked
                              ? [...draft.metodos, m.codigo]
                              : draft.metodos.filter((x) => x !== m.codigo)
                          )
                        }
                      />
                      <span>
                        <strong>{m.nombre}</strong>
                        <small>{m.descripcion}</small>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <p className="field-hint">
                  También podrás añadir criterios específicos del examen o de la clase dentro de la
                  matriz.
                </p>
              </fieldset>
              <div className="form-actions">
                <button className="button button-primary" disabled={busy || !draft.metodos.length}>
                  {busy ? 'Guardando…' : 'Crear evaluación y añadir capturas'}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => setCreating(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
          <section className="evaluation-list" aria-label="Evaluaciones guardadas">
            <h2>Evaluaciones del plan</h2>
            {!current.items.length ? (
              <p>Todavía no hay evaluaciones de interfaz para este plan.</p>
            ) : (
              current.items.map((s) => (
                <Link
                  className="record-card"
                  key={s.id}
                  to={`/evaluacion/${s.id}?plan_id=${p}&paso=1`}
                >
                  <strong>{s.nombre}</strong>
                  <span>{s.interfaz}</span>
                  <small>
                    {s.metodos.length} métodos · versión {s.version} · Abrir evaluación →
                  </small>
                </Link>
              ))
            )}
          </section>
        </>
      )}
      <UnsavedChangesGuard dirty={dirty} busy={busy} />
    </div>
  )
}
