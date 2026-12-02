import { useEffect, useRef, useState } from 'react'
import { evaluation } from '../../services/evaluation.js'
export default function ProposalStep({ p, data, busy, run }) {
  const eligible = data.filas.filter((f) => f.estado === 'no_cumple' && f.revisado_en),
    [checked, setChecked] = useState(() => eligible.slice(0, 20).map((f) => f.codigo)),
    [privacy, setPrivacy] = useState(false),
    [protoId, setProtoId] = useState(data.prototipos[0]?.id || ''),
    [proto, setProto] = useState(null),
    [error, setError] = useState(''),
    [generating, setGenerating] = useState(''),
    [generationFailed, setGenerationFailed] = useState(false),
    [width, setWidth] = useState('full'),
    key = useRef(crypto.randomUUID())
  useEffect(() => {
    let active = true
    setProto(null)
    setError('')
    if (protoId)
      evaluation
        .prototipo(p, data.id, protoId)
        .then((r) => active && setProto(r))
        .catch((e) => active && setError(e.message))
    return () => {
      active = false
    }
  }, [p, data.id, protoId])
  useEffect(() => {
    setPrivacy(false)
    key.current = crypto.randomUUID()
  }, [data.version])
  useEffect(() => {
    if (!protoId && data.prototipos[0]) setProtoId(data.prototipos[0].id)
  }, [data.prototipos, protoId])
  const toggle = (code) => {
    setPrivacy(false)
    key.current = crypto.randomUUID()
    setChecked((old) => (old.includes(code) ? old.filter((x) => x !== code) : [...old, code]))
  }
  async function generate(useLocal = false) {
    setGenerating(useLocal ? 'local' : 'gemini')
    setGenerationFailed(false)
    try {
      const r = await run(
        () =>
          useLocal
            ? evaluation.generarLocal(p, data.id, {
                version: data.version,
                solicitud_id: key.current,
                codigos: checked,
              })
            : evaluation.generar(p, data.id, {
                version: data.version,
                solicitud_id: key.current,
                privacidad_confirmada: privacy,
                codigos: checked,
              }),
        'Nueva interfaz guardada. Revisa la vista previa y descarga esta versión.'
      )
      if (r?.prototipo_id) {
        setProtoId(r.prototipo_id)
        setPrivacy(false)
      } else setGenerationFailed(true)
    } finally {
      setGenerating('')
      key.current = crypto.randomUUID()
    }
  }
  return (
    <>
      <section className="form-panel evaluation-form">
        <h2>4. Generar la interfaz mejorada</h2>
        <p>
          Selecciona las mejoras que quieres incorporar a las pantallas del producto evaluado.
          Generar crea una versión nueva. Más abajo puedes recorrer y descargar las versiones guardadas.
        </p>
        {!eligible.length ? (
          <p className="notice">
            Primero registra y guarda al menos un problema en la matriz, con su mejora y la forma de
            comprobarla.
          </p>
        ) : (
          <>
            <fieldset disabled={busy}>
              <legend>Mejoras solicitadas para esta versión · máximo 20</legend>
              {eligible.map((f) => (
                <label className="method-option" key={f.id}>
                  <input
                    type="checkbox"
                    checked={checked.includes(f.codigo)}
                    disabled={!checked.includes(f.codigo) && checked.length >= 20}
                    onChange={() => toggle(f.codigo)}
                  />
                  <span>
                    <strong>
                      {f.codigo} · {f.definicion.titulo}
                    </strong>
                    <small>{f.mejora}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <label className="review-checkbox">
              <input
                type="checkbox"
                checked={privacy}
                disabled={busy}
                onChange={(e) => setPrivacy(e.target.checked)}
              />
              Revisé las capturas, el contexto y las mejoras seleccionadas y confirmo que puedo
              enviarlos a Gemini.
            </label>
            <div className="form-actions">
              <button
                className="button button-primary"
                disabled={busy || !privacy || !checked.length}
                onClick={() => generate(false)}
              >
                {generating === 'gemini' ? 'Generando con Gemini…' : 'Generar nueva interfaz con Gemini'}
              </button>
              <button
                className="button button-outline"
                disabled={busy || !checked.length}
                onClick={() => generate(true)}
              >
                {generating === 'local' ? 'Creando interfaz local…' : 'Crear nueva interfaz local'}
              </button>
            </div>
            <p className="field-hint">
              Gemini utiliza las capturas y puede corregir una vez una respuesta con estructura inválida.
              La generación local utiliza plantillas del producto y datos de ejemplo, sin enviar datos a Gemini.
              Es un punto de partida: conserva las mejoras como pendientes y requiere revisar cuáles cubre.
            </p>
          </>
        )}
      </section>
      {generationFailed && (
        <p className="notice" role="status">
          La solicitud nueva no se guardó. {data.prototipos.length
            ? 'La vista previa y la descarga siguientes corresponden a una versión anterior guardada.'
            : 'Todavía no existe una interfaz guardada para descargar.'}
        </p>
      )}
      {data.prototipos.length > 0 && (
        <section className="form-panel evaluation-form">
          <h2>Interfaces guardadas para descargar</h2>
          <p>Descargar conserva la versión seleccionada; no inicia otra generación.</p>
          <label htmlFor="proposal-version">Versión de la propuesta</label>
          <select
            id="proposal-version"
            value={protoId}
            disabled={busy}
            onChange={(e) => setProtoId(e.target.value)}
          >
            {data.prototipos.map((x, i) => (
              <option key={x.id} value={x.id}>
                {i === 0 ? 'Más reciente · ' : ''}
                {new Date(x.creado_en).toLocaleString('es-EC')} · Matriz v{x.version_fuente}
              </option>
            ))}
          </select>
        </section>
      )}
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {protoId && !proto && !error && <p role="status">Cargando la propuesta visual…</p>}
      {proto && (
        <>
          <section className="form-panel evaluation-form">
            <h2>{proto.especificacion.titulo}</h2>
            <p>{proto.especificacion.resumen}</p>
            <p className="field-hint">
              Origen: {proto.modelo === 'local-ihc' ? 'generación local' : 'Gemini'}.
              {' '}Guardada el {new Date(proto.creado_en).toLocaleString('es-EC')} desde la matriz v{proto.version_fuente}.
              {' '}La vista previa y el HTML descargado contienen esta misma interfaz.
            </p>
            {proto.especificacion.pantallas.some((screen) => screen.id === 'matriz-verificacion') && (
              <p className="notice">Esta versión anterior contiene una plantilla de revisión. Crea una nueva interfaz para obtener las pantallas del producto.</p>
            )}
            {proto.especificacion.mejoras_pendientes?.length > 0 && (
              <div className="notice" role="status">
                <strong>{proto.especificacion.mejoras_pendientes.length} mejoras pendientes de completar.</strong>
                <p>Esta versión no declara resueltos todos los cambios solicitados. Revisa su alcance antes de validarla.</p>
                <ul>{proto.especificacion.mejoras_pendientes.map((m) => <li key={m.codigo}><strong>{m.codigo}:</strong> {m.cambio}</li>)}</ul>
              </div>
            )}
            <div className="form-actions">
              <button
                className="button button-primary"
                disabled={busy}
                onClick={() =>
                  run(
                    () => evaluation.descargar(p, data.id, 'html', proto.id),
                    'Archivo HTML preparado para descargar.'
                  )
                }
              >
                Descargar HTML de esta versión
              </button>
              <button
                className="button button-outline"
                disabled={busy}
                onClick={() =>
                  run(
                    () => evaluation.descargar(p, data.id, 'json', proto.id),
                    'Especificación de la propuesta preparada.'
                  )
                }
              >
                Descargar especificación
              </button>
            </div>
            <label htmlFor="proposal-width">Tamaño de vista previa</label>
            <select id="proposal-width" value={width} onChange={(e) => setWidth(e.target.value)}>
              <option value="full">Escritorio · ancho disponible</option>
              <option value="mobile">Teléfono · 360 píxeles</option>
            </select>
            <details>
              <summary>Mejoras incorporadas y su origen</summary>
              <ul>
                {proto.especificacion.mejoras_aplicadas.map((m, i) => (
                  <li key={i}>
                    <strong>{m.codigo}:</strong> {m.cambio}
                  </li>
                ))}
              </ul>
            </details>
          </section>
          <div className={`prototype-preview ${width === 'mobile' ? 'prototype-mobile' : ''}`}>
            <iframe
              title="Vista previa de la interfaz mejorada"
              sandbox="allow-scripts allow-forms"
              srcDoc={proto.html}
            />
          </div>
        </>
      )}
    </>
  )
}
