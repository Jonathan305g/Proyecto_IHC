import { useEffect, useState } from 'react'
import FormField from '../FormField.jsx'
import { evaluation, optimizarCaptura } from '../../services/evaluation.js'
export function Capture({ p, s, c, onDelete, disabled }) {
  const [image, setImage] = useState(null),
    [error, setError] = useState('')
  useEffect(() => {
    let active = true
    evaluation
      .captura(p, s, c.id)
      .then((x) => active && setImage(`data:${x.mime};base64,${x.base64}`))
      .catch((e) => active && setError(e.message))
    return () => {
      active = false
    }
  }, [p, s, c.id])
  return (
    <figure className="capture-card">
      {image ? (
        <a href={image} download={`captura-${c.id}.jpg`}>
          <img src={image} alt={c.titulo} />
        </a>
      ) : (
        <p role="status">{error || 'Cargando captura…'}</p>
      )}
      <figcaption>
        <strong>{c.titulo}</strong>
        <span>{Math.ceil(c.tamano_bytes / 1024)} KiB · Selecciona la imagen para descargarla</span>
      </figcaption>
      {onDelete && (
        <button
          type="button"
          className="button button-outline button-sm"
          disabled={disabled}
          onClick={() => onDelete(c.id)}
        >
          Quitar captura {c.titulo}
        </button>
      )}
    </figure>
  )
}
export default function InterfaceStep({ p, data, busy, dirty, run, onDirty }) {
  const [title, setTitle] = useState(''),
    [file, setFile] = useState(null),
    [processing, setProcessing] = useState(false),
    [error, setError] = useState(''),
    [fileKey, setFileKey] = useState(0),
    [editing, setEditing] = useState(false)
  async function choose(f) {
    setFile(null)
    setError('')
    if (!f) return
    setProcessing(true)
    onDirty(true)
    try {
      setFile(await optimizarCaptura(f))
    } catch (e) {
      setError(e.message)
    } finally {
      setProcessing(false)
    }
  }
  async function upload(e) {
    e.preventDefault()
    const ok = await run(
      () => evaluation.subir(p, data.id, { version: data.version, titulo: title, archivo: file }),
      'Captura guardada. Continúa con la matriz de evaluación.'
    )
    if (ok) {
      setFile(null)
      setTitle('')
      setFileKey((n) => n + 1)
    }
  }
  return (
    <>
      <section className="form-panel evaluation-form">
        <h2>1. Interfaz y evidencias</h2>
        <dl className="summary-grid">
          <div>
            <dt>Interfaz</dt>
            <dd>{data.interfaz}</dd>
          </div>
          <div>
            <dt>Contexto de uso</dt>
            <dd>{data.contexto}</dd>
          </div>
        </dl>
        {data.referencia && (
          <a href={data.referencia} target="_blank" rel="noreferrer">
            Abrir referencia de la interfaz
          </a>
        )}
        <p>
          Agrega hasta tres pantallas que permitan entender la tarea. Revisa que las imágenes no
          contengan nombres, correos ni otros datos personales.
        </p>
        <p className="field-hint">
          La captura se optimiza antes de guardarse: máximo 1 MiB por imagen. Utiliza un recorte
          legible del contenido que vas a revisar.
        </p>
        <button
          type="button"
          className="button button-outline"
          disabled={busy || dirty}
          onClick={() => setEditing(true)}
        >
          Editar nombre y contexto de la evaluación
        </button>
        {editing && (
          <MetadataForm
            key={data.version}
            data={data}
            p={p}
            busy={busy}
            run={run}
            onDirty={onDirty}
            onDone={() => {
              setEditing(false)
              onDirty(false)
            }}
          />
        )}
        {!editing && (
          <form onSubmit={upload}>
            <fieldset disabled={busy || processing || data.capturas.length >= 3}>
              <FormField
                id="capture-title"
                label="Nombre de la pantalla"
                help="Nombra el paso del recorrido que muestra la captura."
                example="Formulario de confirmación antes de guardar"
              >
                <input
                  maxLength={180}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    onDirty(true)
                  }}
                />
              </FormField>
              <FormField
                id="capture-file"
                label="Captura de pantalla"
                help="Selecciona un archivo PNG o JPG de hasta 10 MiB; el sistema lo optimiza antes de enviarlo."
              >
                <input
                  key={fileKey}
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => choose(e.target.files?.[0])}
                />
              </FormField>
              {file && <p role="status">Captura preparada: {Math.ceil(file.size / 1024)} KiB.</p>}
              {processing && <p role="status">Preparando la imagen…</p>}
              {error && (
                <p role="alert" className="notice notice-error">
                  {error}
                </p>
              )}
              <button
                className="button button-primary"
                disabled={!file || !title.trim() || busy || processing}
              >
                Guardar captura
              </button>
            </fieldset>
          </form>
        )}
        {data.capturas.length >= 3 && <p>Ya guardaste las tres capturas de esta evaluación.</p>}
      </section>
      <section aria-label="Capturas guardadas">
        <h2>Pantallas que se analizarán</h2>
        {!data.capturas.length ? (
          <p>
            Todavía no hay capturas. Puedes completar la matriz manualmente; el análisis visual
            requiere al menos una imagen.
          </p>
        ) : (
          <div className="capture-grid">
            {data.capturas.map((c) => (
              <Capture
                key={c.id}
                p={p}
                s={data.id}
                c={c}
                disabled={busy}
                onDelete={(id) =>
                  run(
                    () => evaluation.borrarCaptura(p, data.id, id, { version: data.version }),
                    'Captura retirada.'
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
function MetadataForm({ p, data, busy, run, onDirty, onDone }) {
  const [draft, setDraft] = useState(() =>
      Object.fromEntries(['nombre', 'interfaz', 'contexto', 'referencia'].map((k) => [k, data[k]]))
    ),
    frozen = data.filas.some((f) => f.revisado_en) || data.prototipos.length > 0
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (
          await run(
            () => evaluation.editar(p, data.id, { ...draft, version: data.version }),
            'Datos de la evaluación guardados.'
          )
        )
          onDone()
      }}
    >
      <fieldset disabled={busy}>
        <legend>Datos de la evaluación</legend>
        {[
          ['nombre', 'Nombre de la evaluación', 180],
          ['interfaz', 'Interfaz o pantalla evaluada', 180],
          ['contexto', 'Personas, objetivo y contexto de uso', 3000],
          ['referencia', 'Enlace de referencia', 1000],
        ].map(([k, label, max]) => (
          <FormField
            id={`edit-evaluation-${k}`}
            label={label}
            key={k}
            optional={k === 'referencia'}
            help={
              k === 'contexto'
                ? 'Describe el contexto sin incluir nombres, contactos ni otros datos personales.'
                : k === 'referencia'
                  ? 'Referencia pública de la interfaz.'
                  : 'Usa un nombre que permita identificar esta revisión.'
            }
          >
            {k === 'contexto' ? (
              <textarea
                disabled={frozen}
                maxLength={max}
                value={draft[k]}
                onChange={(e) => {
                  onDirty(true)
                  setDraft((d) => ({ ...d, [k]: e.target.value }))
                }}
              />
            ) : (
              <input
                type={k === 'referencia' ? 'url' : 'text'}
                disabled={frozen && k !== 'nombre'}
                maxLength={max}
                value={draft[k]}
                onChange={(e) => {
                  onDirty(true)
                  setDraft((d) => ({ ...d, [k]: e.target.value }))
                }}
              />
            )}
          </FormField>
        ))}
        {frozen && (
          <p className="field-hint">
            La interfaz y el contexto se conservan porque ya sustentan revisiones. Puedes cambiar el
            nombre o crear otra evaluación para un alcance distinto.
          </p>
        )}
        <div className="form-actions">
          <button className="button button-primary">Guardar datos de la evaluación</button>
          <button type="button" className="button button-outline" onClick={onDone}>
            Cancelar edición de datos
          </button>
        </div>
      </fieldset>
    </form>
  )
}
