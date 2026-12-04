// Catches a render crash so the page shows a reason and a Reload button, never a blank page.
import { Btn } from '@kirocrew/app-sdk/ui'
import { RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Component } from 'react'

type Props = { children: ReactNode }
type State = { error: string | null; attempt: number }

export class Boundary extends Component<Props, State> {
  state: State = { error: null, attempt: 0 }

  static getDerivedStateFromError(err: unknown): Partial<State> {
    const message = err instanceof Error && err.message ? err.message : 'an unknown error'
    return { error: message.length > 140 ? `${message.slice(0, 137)}...` : message }
  }

  componentDidCatch() {
    // The reason is shown on the page. Nothing is logged, so no note text can reach logs.
  }

  // A new key mounts a fresh page, which loads the notes again.
  reload = () => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }))

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col h-full min-h-0 items-center justify-center gap-3 p-6 text-center">
          <div className="text-base font-semibold">Sticky Board stopped</div>
          <div className="text-sm text-muted" role="alert">
            The page hit an error: {this.state.error}. Saved notes are safe on disk. Press Reload to open the board again.
          </div>
          <Btn onClick={this.reload}>
            <RotateCcw size={14} /> Reload
          </Btn>
        </div>
      )
    }
    return <div key={this.state.attempt} className="flex flex-col h-full min-h-0">{this.props.children}</div>
  }
}
