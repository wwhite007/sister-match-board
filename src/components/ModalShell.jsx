import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function ModalShell({ children, onClose, labelledBy, className = '' }) {
  const [isClosing, setIsClosing] = useState(false)
  const panelRef = useRef(null)
  const closeTimerRef = useRef(null)
  const isClosingRef = useRef(false)
  const onCloseRef = useRef(onClose)
  const restoreFocusRef = useRef(document.activeElement)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setIsClosing(true)
    closeTimerRef.current = window.setTimeout(() => onCloseRef.current(), 220)
  }, [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusFrame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector('button')?.focus()
    })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = [...panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable.at(-1)

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(focusFrame)
      window.clearTimeout(closeTimerRef.current)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      restoreFocusRef.current?.focus?.()
    }
  }, [requestClose])

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) requestClose()
  }

  return createPortal(
    <div
      className={`modal-backdrop ${isClosing ? 'is-closing' : ''}`}
      onMouseDown={handleBackdropClick}
      role="presentation"
    >
      <section
        ref={panelRef}
        className={`modal-shell ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <button className="modal-close" type="button" onClick={requestClose} aria-label="关闭弹窗">
          <X size={20} aria-hidden="true" />
        </button>
        {children}
      </section>
    </div>,
    document.body,
  )
}

export default ModalShell
