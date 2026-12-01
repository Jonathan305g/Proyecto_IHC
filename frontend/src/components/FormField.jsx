import { cloneElement } from 'react'
export default function FormField({ id, label, help, example, optional = false, children }) {
  return (
    <div className="guided-field">
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        <span className="field-optional">{optional ? ' · opcional' : ' · obligatorio'}</span>
      </div>
      {cloneElement(children, {
        id,
        'aria-describedby': `${id}-help`,
        required: !optional,
        ...children.props,
      })}
      <p id={`${id}-help`} className="field-hint">
        {help}
        {example && <span className="field-example">Ejemplo: {example}</span>}
      </p>
    </div>
  )
}
