// Small building blocks shared by the page.
import { Btn } from '@kirocrew/app-sdk/ui'
import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

// Every button that waits on the backend uses this: spinner, disabled and aria-busy.
export function BusyBtn(props: {
  busy?: boolean
  disabled?: boolean
  onClick?: () => void
  icon?: ReactNode
  variant?: string
  title?: string
  children?: ReactNode
}) {
  const { busy = false, disabled = false, onClick, icon, variant, title, children } = props
  return (
    <Btn
      onClick={onClick}
      disabled={busy || disabled}
      aria-busy={busy}
      aria-disabled={busy || disabled}
      variant={variant}
      title={title}
    >
      {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : icon}
      {children}
    </Btn>
  )
}
