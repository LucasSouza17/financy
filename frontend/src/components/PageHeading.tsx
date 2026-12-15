import { Plus } from 'lucide-react'

export function PageHeading({
  title,
  description,
  action,
  onAction,
}: {
  title: string
  description: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <button className="button primary" onClick={onAction}>
        <Plus size={16} />
        {action}
      </button>
    </div>
  )
}
