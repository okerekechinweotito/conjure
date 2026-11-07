// Test stand-in for '@kirocrew/app-sdk/ui': plain elements with the same props.
import type { ReactNode } from 'react'

type P = { children?: ReactNode; className?: string; [k: string]: unknown }

export const Card = ({ children, className }: P) => <section className={className}>{children}</section>
export const CardTitle = ({ children }: P) => <h3>{children}</h3>
export const Btn = ({ children, onClick, disabled }: P & { onClick?: () => void; disabled?: boolean }) => (
  <button onClick={onClick} disabled={disabled}>
    {children}
  </button>
)
export const Badge = ({ children }: P) => <span>{children}</span>
export const InfoTip = ({ text }: { text: string }) => <span title={text}>?</span>
export const EmptyState = ({ title, description }: { title: string; description?: string }) => (
  <div>
    <p>{title}</p>
    {description && <p>{description}</p>}
  </div>
)
export const MarkdownRenderer = ({ content }: { content: string }) => <pre>{content}</pre>
