import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

export function Modal({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: ReactNode }) {
  const modalRef = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  const previousFocusRef = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null)
  const titleId = useId()
  const descriptionId = useId()
  closeRef.current = onClose

  useEffect(() => {
    const modal = modalRef.current
    const focusable = () => Array.from(modal?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])') || [])
    const initial = modal?.querySelector<HTMLElement>('[data-initial-focus]') || focusable()[0]
    initial?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeRef.current()
      if (event.key !== 'Tab') return
      const items = focusable()
      if (!items.length) { event.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.removeEventListener('keydown', onKeyDown); previousFocusRef.current?.focus() }
  }, [])

  return <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className="modal-header"><div><h2 id={titleId}>{title}</h2><p id={descriptionId}>{subtitle}</p></div><button type="button" className="icon-button bordered" onClick={onClose} aria-label="Fechar"><X size={16} /></button></div>
      {children}
    </section>
  </div>
}
