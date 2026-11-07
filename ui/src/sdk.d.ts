// Types for the host-provided App SDK (resolved at runtime through the dashboard import map).
declare module '@kirocrew/app-sdk' {
  export interface Theme {
    mode: 'dark' | 'light'
    accent?: string
    colorTheme?: string
  }
  export function useTheme(): Theme
  export function useNavigate(): (path: string) => void
  export function useNotify(): (text: string, opts?: { kind?: 'info' | 'success' | 'error' }) => void
  export function useAppInfo(): { name: string; version: string }
  // Sets the count badge on this app's sidebar entry (0 clears it).
  export function useNavBadge(): ((count: number) => void) | undefined
  // The host's embedded chat (exported at runtime by the dashboard; not in the public docs yet).
  // It may be missing on an older host, so callers check it before rendering.
  export interface ChatEmbedProps {
    slotKey: string
    agent?: string
    placeholder?: string
    frameless?: boolean
    startAtBottom?: boolean
    onSend?: (text: string, meta?: Record<string, unknown>) => Promise<void>
    aboveComposer?: import('react').ReactNode
    composerMaxHeight?: number
    hide?: Array<'attach' | 'stop' | 'header' | 'toolDetails' | 'queue' | 'followUps'>
  }
  export const ChatEmbed: import('react').ComponentType<ChatEmbedProps> | undefined
}

declare module '@kirocrew/app-sdk/ui' {
  import type { ComponentType, ReactNode } from 'react'
  type P = { children?: ReactNode; className?: string; [k: string]: unknown }
  export const Card: ComponentType<P>
  export const CardTitle: ComponentType<P>
  export const Btn: ComponentType<P & { onClick?: () => void; disabled?: boolean; variant?: string }>
  export const Badge: ComponentType<P>
  export const InfoTip: ComponentType<P & { text: string }>
  export const EmptyState: ComponentType<P & { title: string; description?: string }>
  export const MarkdownRenderer: ComponentType<{ content: string }>
}
