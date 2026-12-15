import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './ui/dialog'

export function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string
  subtitle: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogPortal>
        <DialogOverlay className="overlay" />
        <DialogContent
          className="modal modal-position"
          onOpenAutoFocus={(event) => {
            const target = (
              event.currentTarget as HTMLElement | null
            )?.querySelector<HTMLElement>('[data-initial-focus]')
            if (target) {
              event.preventDefault()
              target.focus()
            }
          }}
        >
          <div className="modal-header">
            <div>
              <DialogTitle asChild>
                <h2>{title}</h2>
              </DialogTitle>
              <DialogDescription asChild>
                <p>{subtitle}</p>
              </DialogDescription>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                className="icon-button bordered"
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </DialogClose>
          </div>
          {children}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
