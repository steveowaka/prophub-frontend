// Modal = a pop-up box that appears on top of the page and greys out
// everything behind it until the user closes it (e.g. "Add property", "Move out")

import { useEffect } from 'react'

function Modal({ open, onClose, title, description, children, footer }) {
  // Close the modal when the user presses Escape
  useEffect(() => {
    if (!open) return
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-900/50 px-4 py-16 md:py-28"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="w-full max-w-[520px] rounded-2xl bg-surface p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="modal-title" className="font-heading text-[22px] font-medium">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}

        <div className="mt-5 flex flex-col gap-4">{children}</div>

        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  )
}

export default Modal
