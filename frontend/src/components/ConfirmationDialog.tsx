import { AlertTriangle, Trash2 } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './ui/button'

interface ConfirmationDialogProps {
  title: string
  description: string
  error: string
  busy: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmationDialog({
  title,
  description,
  error,
  busy,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  return (
    <Modal
      title={title}
      subtitle="Esta ação não pode ser desfeita."
      onClose={onCancel}
    >
      <div className="confirmation-content">
        <span className="confirmation-icon">
          <AlertTriangle size={22} />
        </span>
        <p>{description}</p>
      </div>

      {error && (
        <p className="confirmation-error" role="alert">
          {error}
        </p>
      )}

      <div className="confirmation-actions">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={busy}
          data-initial-focus
        >
          Cancelar
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={onConfirm}
          disabled={busy}
        >
          <Trash2 size={16} />
          {busy ? 'Excluindo...' : 'Sim, excluir'}
        </Button>
      </div>
    </Modal>
  )
}
