import { useEffect, useRef, useState } from 'react'
import { api } from './api'

interface Message {
  role?: string
  content?: string
  text?: string
}

interface Props {
  buildId: string
  slotKey: string
  canReply: boolean
  questions?: Array<{ question: string; recommended: string }>
  onReply: (text: string) => Promise<void>
  version: string
}

// The build's chat session, read through Conjure's backend, with a reply box while planning.
export function ChatThread({ buildId, slotKey, canReply, questions, onReply, version }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const list = useRef<HTMLUListElement | null>(null)

  useEffect(() => {
    api
      .get<{ messages?: Message[] }>(`/builds/${buildId}/messages?limit=30`)
      .then((r) => setMessages(r.messages ?? []))
      .catch(() => setMessages([]))
  }, [buildId, version])

  // Keep the newest message in view.
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [messages])

  async function send() {
    setSending(true)
    try {
      await onReply(text)
      setText('')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="cj-chat cj-panel cj-stack" aria-label="Chat with the build agent">
      <div className="cj-row" style={{ justifyContent: 'space-between' }}>
        <strong>Conversation</strong>
        <span className="cj-muted">
          <a href={`/chat?sid=${encodeURIComponent(slotKey)}`}>Open the full chat</a>
        </span>
      </div>
      {questions && questions.length > 0 && (
        <div className="cj-stack" role="group" aria-label="Questions">
          {questions.map((q, i) => (
            <p key={i}>
              <strong>{q.question}</strong>
              <br />
              <span className="cj-muted">Recommended: {q.recommended}</span>
            </p>
          ))}
        </div>
      )}
      <ul className="cj-stack cj-messages" ref={list}>
        {messages.slice(-30).map((m, i) => (
          <li key={i} className={m.role === 'user' ? 'cj-muted' : undefined}>
            {(m.content ?? m.text ?? '').slice(0, 600)}
          </li>
        ))}
      </ul>
      {canReply && (
        <div className="cj-row">
          <input type="text" aria-label="Reply" value={text} onChange={(e) => setText(e.target.value)} placeholder="Answer the questions" />
          <button className="cj-secondary" onClick={send} disabled={!text.trim() || sending}>
            Send
          </button>
        </div>
      )}
    </section>
  )
}
