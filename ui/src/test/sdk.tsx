// Test stand-in for '@kirocrew/app-sdk'. Tests set `sdkState` to control the theme and capture calls.
export const sdkState: { mode: string | undefined; navigated: string[]; notes: string[]; badge: number | null } = {
  mode: 'dark',
  navigated: [],
  notes: [],
  badge: null,
}

export function useNavBadge() {
  return (n: number) => {
    sdkState.badge = n
  }
}

export function useTheme() {
  return { mode: sdkState.mode }
}

export function useNavigate() {
  return (path: string) => {
    sdkState.navigated.push(path)
  }
}

export function useNotify() {
  return (text: string) => {
    sdkState.notes.push(text)
  }
}

// Stand-in for the host's ChatEmbed: shows the slot and whatever sits above the composer,
// and sends through onSend like the real one does when a host passes it.
export function ChatEmbed(props: { slotKey: string; aboveComposer?: unknown; onSend?: (t: string) => Promise<void> }) {
  return (
    <div data-testid="chat-embed" data-slot={props.slotKey}>
      {props.aboveComposer as never}
      {/* The real ChatEmbed catches a refused send and keeps the text; so does this stand-in. */}
      <button onClick={() => props.onSend?.('typed in embed')?.catch(() => undefined)}>Embed send</button>
    </div>
  )
}

export function useAppInfo() {
  return { name: 'conjure', version: '0.1.0' }
}
