import { useEffect, useRef, useState } from 'react'
import { ErrorState } from './UiState.jsx'
import { scrum } from '../services/scrum.js'

export default function SprintBacklogAssistant({ planId, sprint, disabled, onGenerated, onUseTask }) {
 const [ids, setIds] = useState([]), [privacy, setPrivacy] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [generated, setGenerated] = useState(null)
 const key = useRef(crypto.randomUUID())
 useEffect(() => { setPrivacy(false); key.current = crypto.randomUUID() }, [sprint.version])
 const saved = sprint.borrador_ia || sprint.eventos.find(e => e.accion === 'borrador_ia' && e.detalle?.estado === 'completado')?.detalle
 const draft = saved || generated
 async function generate() {
  setBusy(true); setError('')
  try { setGenerated(await scrum.borradorIA(planId, sprint.id, { version: sprint.version, solicitud_id: key.current, historia_ids: ids, privacidad_confirmada: privacy })); key.current = crypto.randomUUID(); onGenerated() }
  catch (e) { setError(`${e.message} Actualiza el tablero para recuperar un resultado cuya confirmación se haya perdido.`) }
  finally { setBusy(false) }
 }
 return <section className="form-panel" aria-label="Asistente del Sprint Backlog">
  <h2>Borrador del Sprint Backlog con Gemini</h2>
  <p>Propone historias de usuario, prioridades, criterios de aceptación y tareas técnicas a partir de las historias seleccionadas. El borrador se guarda separado del trabajo comprometido y requiere revisión humana.</p>
  {sprint.estado !== 'cerrado' && <fieldset className="scrum-fieldset" disabled={disabled || busy}>
   <legend>Historias para el borrador (máximo diez)</legend>
   {sprint.historias.map(h => <label key={h.id}><input type="checkbox" checked={ids.includes(h.id)} onChange={e => { setIds(v => e.target.checked ? [...v, h.id] : v.filter(id => id !== h.id)); setPrivacy(false); key.current = crypto.randomUUID() }} />#{h.id} · {h.titulo}</label>)}
   <details><summary>Revisar los textos de origen antes de enviarlos</summary>{sprint.historias.filter(h => ids.includes(h.id)).map(h => <article key={h.id}><h3>#{h.id} · {h.titulo}</h3><p style={{ whiteSpace: 'pre-wrap' }}>{h.descripcion}</p><p>Criterio: {h.criterio_aceptacion}</p><p>Prioridad: {h.prioridad}</p></article>)}</details>
   <label><input type="checkbox" checked={privacy} onChange={e => setPrivacy(e.target.checked)} />Revisé los textos seleccionados y confirmé que no contienen nombres ni información privada para enviar a Gemini.</label>
   <button className="button button-primary" disabled={!privacy || !ids.length || ids.length > 10} onClick={generate}>Generar borrador del Sprint Backlog</button>
  </fieldset>}
  {busy && <p role="status">Generando borrador con Gemini…</p>}{error && <><ErrorState message={error} /><button type="button" className="button button-outline" disabled={busy} onClick={() => { key.current = crypto.randomUUID(); setPrivacy(false); setError('') }}>Preparar otra solicitud tras comprobar el tablero</button></>}
  {draft && <div><h3>Borrador para revisión · versión de origen {draft.version_fuente}</h3>
   {draft.version_fuente !== sprint.version && <p role="status">El sprint cambió desde la generación. Comprueba que cada sugerencia sigue siendo pertinente.</p>}
   <p>Estas sugerencias no cambian las historias, su prioridad ni sus criterios guardados. Revisa su contenido antes de planificar cambios. Las tareas se incorporan solo después de revisar y guardar el formulario de nueva tarea.</p>
   {draft.borrador.historias.map(h => <article key={h.historia_id}><h4>Historia #{h.historia_id}: {h.titulo}</h4><p>{h.descripcion}</p><p>Prioridad propuesta: {h.prioridad} (1 es la más alta).</p><p>Criterio propuesto: {h.criterio_aceptacion}</p><ul>{h.tareas.map((titulo, i) => <li key={i}>{titulo} {sprint.estado !== 'cerrado' && <button type="button" className="button button-outline" disabled={disabled || busy || !sprint.historias.some(s => s.id === h.historia_id)} onClick={() => onUseTask(h.historia_id, titulo)}>Revisar tarea {i + 1} de historia #{h.historia_id}</button>}</li>)}</ul></article>)}
  </div>}
 </section>
}
