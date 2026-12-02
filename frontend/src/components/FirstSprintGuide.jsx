import { useState } from 'react'
import { Link } from 'react-router'

export default function FirstSprintGuide({ planId, stories, members, busy, onEstimate, onPrepare }) {
  const [points, setPoints] = useState({})
  const pending = stories.filter(s => s.estado === 'pendiente')
  const ready = pending.filter(s => Number.isInteger(s.puntos) && s.puntos > 0)
  const unestimated = pending.filter(s => s.puntos == null)
  const activeMembers = members.filter(m => m.activo)
  return <section className="form-panel" aria-label="Preparar el primer sprint">
    <h2>Prepara el primer sprint</h2>
    <p>Este plan todavía no tiene un sprint guardado. Completa estos pasos para organizar el trabajo.</p>
    <ol>
      <li>Revisa el <Link to={`/backlog?plan_id=${planId}`}>backlog de este plan</Link>: {pending.length} historias pendientes, {ready.length} con puntos.</li>
      <li>Acuerda y guarda los puntos de cada historia. Los puntos representan esfuerzo relativo.</li>
      <li>Agrega un responsable del producto en el formulario siguiente: {activeMembers.length} disponibles.</li>
      <li>Prepara la planificación, revisa fechas, objetivo, capacidad y responsables, y pulsa Guardar planificación.</li>
    </ol>
    {!pending.length && <p className="notice">Primero crea una historia o aprueba un hallazgo desde Revisión de IA.</p>}
    {unestimated.map(s => <form key={`${s.id}-${s.version}`} className="scrum-inline" onSubmit={e => { e.preventDefault(); onEstimate(s, Number(points[s.id])) }}>
      <label>Puntos de historia #{s.id} · {s.titulo}<input type="number" required min="1" max="100" step="1" value={points[s.id] ?? ''} disabled={busy} onChange={e => setPoints(old => ({ ...old, [s.id]: e.target.value }))} /></label>
      <button className="button button-outline" disabled={busy}>Guardar puntos de historia #{s.id}</button>
    </form>)}
    <p>Preparar solo completa un formulario con hasta 100 historias estimadas. Puedes cambiarlo antes de guardarlo.</p>
    <button className="button button-primary" disabled={busy || !ready.length || !activeMembers.length} onClick={() => onPrepare(ready.slice(0, 100), activeMembers)}>Preparar con historias estimadas</button>
    <p className="field-hint">Después abre el tablero, agrega las tareas técnicas y activa el sprint cuando el equipo esté listo.</p>
  </section>
}
