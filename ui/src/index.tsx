import { BuilderPage } from './BuilderPage'
import { BuildView } from './BuildView'
import { PastBuilds } from './PastBuilds'

// The dashboard mounts this default export as the app's page (ui.pages in app.json).
export default function ConjurePage() {
  return (
    <BuilderPage
      renderBuild={(id, onChanged) => <BuildView key={id} buildId={id} onChanged={onChanged} />}
      renderCrypt={(builds, onOpen, refresh, selected) => <PastBuilds builds={builds} onOpen={onOpen} refresh={refresh} selected={selected} />}
    />
  )
}
