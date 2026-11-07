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
