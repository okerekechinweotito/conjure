import { useEffect, useRef, useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { ChatEmbed, useNavigate } from '@kirocrew/app-sdk'
import { api } from './api'
import { ModelPicker } from './ModelPicker'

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
  model?: string | null
}

// The build's chat session. Uses the host's ChatEmbed (streaming, approvals, option chips, Stop)
// and falls back to a read-only list of recent messages on a host without it.
export function ChatThread({ buildId, slotKey, canReply, questions, onReply, version, model }: Props) {
  const navigate = useNavigate()
  const pending = canReply && questions && questions.length > 0

  const askBox = pending ? (
    <div className="cj-questions" role="group" aria-label="Questions">
      {questions!.map((q, i) => (
        <div key={i} className="cj-question">
          <strong>{q.question}</strong>
          <button className="cj-chip" onClick={() => onReply(q.recommended)} title="Send the recommended answer">
            Use recommended: {q.recommended}
          </button>
        </div>
      ))}
    </div>
  ) : null

  return (
    <section className="cj-chat cj-panel" aria-label="Chat with the build agent">
      <div className="cj-row" style={{ justifyContent: 'space-between' }}>
        <strong>Conversation</strong>
        <button className="cj-primary cj-small cj-with-icon" onClick={() => navigate(`/chat?sid=${encodeURIComponent(slotKey)}`)}>
          <MessageSquare size={14} aria-hidden="true" /> Open full chat
        </button>
      </div>
      {ChatEmbed ? (
        <div className="cj-embed">
          <ChatEmbed
            slotKey={slotKey}
            frameless
            startAtBottom
            hide={['header']}
            placeholder={canReply ? 'Answer the Conjurer, or ask for changes' : 'Message the Conjurer'}
            aboveComposer={askBox}
            // While the plan waits for the user, send through Conjure so the pipeline sees the answer.
            onSend={canReply ? (text) => onReply(text) : undefined}
          />
        </div>
      ) : (
        <Fallback buildId={buildId} version={version} canReply={canReply} askBox={askBox} onReply={onReply} />
      )}
      <ModelPicker buildId={buildId} current={model} />
    </section>
  )
}

function Fallback({ buildId, version, canReply, askBox, onReply }: { buildId: string; version: string; canReply: boolean; askBox: React.ReactNode; onReply: (t: string) => Promise<void> }) {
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
    <>
      <ul className="cj-stack cj-messages" ref={list}>
        {messages.slice(-30).map((m, i) => (
          <li key={i} className={m.role === 'user' ? 'cj-bubble cj-bubble-user' : 'cj-bubble'}>
            {(m.content ?? m.text ?? '').slice(0, 600)}
          </li>
        ))}
      </ul>
      {askBox}
      {canReply && (
        <div className="cj-row">
          <input type="text" aria-label="Reply" value={text} onChange={(e) => setText(e.target.value)} placeholder="Answer the questions" />
          <button className="cj-secondary" onClick={send} disabled={!text.trim() || sending}>
            Send
          </button>
        </div>
      )}
    </>
  )
}
