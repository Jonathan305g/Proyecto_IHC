import { useEffect, useRef, useState } from 'react'
import { evaluation } from '../../services/evaluation.js'
export default function ProposalStep({ p, data, busy, run }) {
  const eligible = data.filas.filter((f) => f.estado === 'no_cumple' && f.revisado_en),
    [checked, setChecked] = useState(() => eligible.slice(0, 20).map((f) => f.codigo)),
    [privacy, setPrivacy] = useState(false),
    [protoId, setProtoId] = useState(data.prototipos[0]?.id || ''),
    [proto, setProto] = useState(null),
    [error, setError] = useState(''),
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
  const toggle = (code) => {
    setPrivacy(false)
    key.current = crypto.randomUUID()
    setChecked((old) => (old.includes(code) ? old.filter((x) => x !== code) : [...old, code]))
  }
  async function generate(useLocal = false) {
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
      'Propuesta visual guardada. Revisa el resultado y sus mejoras.'
    )
    if (r?.prototipo_id) {
      setProtoId(r.prototipo_id)
      setPrivacy(false)
    }
    key.current = crypto.randomUUID()
  }
  return (
    <>
      <section className="form-panel evaluation-form">
        <h2>4. Construir una propuesta de interfaz</h2>
        <p>
          Selecciona los problemas revisados que quieres resolver. Gemini propondrá pantallas con
          etiquetas, campos y acciones; podrás recorrerlas y descargar su código.
        </p>
        {!eligible.length ? (
          <p className="notice">
            Primero registra y guarda al menos un problema en la matriz, con su mejora y la forma de
            comprobarla.
          </p>
        ) : (
          <>
            <fieldset disabled={busy}>
              <legend>Mejoras revisadas que se incorporarán · máximo 20</legend>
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
                {busy ? 'Construyendo propuesta…' : 'Generar interfaz mejorada (IA)'}
              </button>
              <button
                className="button button-outline"
                disabled={busy || !checked.length}
                onClick={() => generate(true)}
              >
                {busy ? 'Construyendo propuesta…' : 'Generar HTML base (sin IA)'}
              </button>
            </div>
            <p className="field-hint">
              Se guardará una nueva versión. Podrás evaluarla con otras sesiones y comparar sus
              resultados.
            </p>
          </>
        )}
      </section>
      {data.prototipos.length > 0 && (
        <section className="form-panel evaluation-form">
          <h2>Propuestas guardadas</h2>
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
              Generada desde la versión {proto.version_fuente} de la evaluación. Las acciones del
              prototipo validan campos y muestran confirmaciones locales.
            </p>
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
                Descargar interfaz HTML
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
            <details open>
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
