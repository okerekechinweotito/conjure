import { LoaderCircle } from 'lucide-react'

// A small turning spinner for a button that is waiting on the backend, so a slow action
// never looks like a crash. Host Tailwind's spin plus our own, as in StageTrack.
export function Spinner({ size = 14 }: { size?: number }) {
  return (
    <span className="cj-spin animate-spin" aria-hidden="true" data-testid="spinner">
      <LoaderCircle size={size} />
    </span>
  )
}
