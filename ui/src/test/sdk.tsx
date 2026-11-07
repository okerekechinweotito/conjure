// Test stand-in for '@kirocrew/app-sdk'. Tests set `sdkState` to control the theme and capture calls.
export const sdkState: { mode: string | undefined; navigated: string[]; notes: string[] } = {
  mode: 'dark',
  navigated: [],
  notes: [],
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

export function useAppInfo() {
  return { name: 'conjure', version: '0.1.0' }
}
