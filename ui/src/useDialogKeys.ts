import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

// Keyboard for an open dialog: focus moves into it, Tab stays inside it, Escape closes it
// (unless `canClose` is false, for example while a request is running), and focus goes back
// to whatever had it before the dialog opened.
export function useDialogKeys(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void, canClose = true) {
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const box = ref.current
    box?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    function onKey(e: KeyboardEvent) {
      const el = ref.current
      if (!el) return
      if (e.key === 'Escape' && canClose) {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (before && document.contains(before)) before.focus()
    }
    // onClose changes every render; the open/close transition is what matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, canClose, ref])
}
