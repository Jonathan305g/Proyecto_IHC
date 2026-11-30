import ContextHelp from './ContextHelp.jsx'
export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
        <ContextHelp />
      </div>
      {action && <div className="page-action">{action}</div>}
    </div>
  )
}
