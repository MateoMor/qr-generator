import { Layout } from './components/Layout'
import { PreviewPanel } from './components/preview/PreviewPanel'
import { AppProvider } from './state/store'

export default function App() {
  return (
    <AppProvider>
      <Layout controls={<div className="card">Controls coming next.</div>} preview={<PreviewPanel />} />
    </AppProvider>
  )
}
