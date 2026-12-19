import { ContentPanel } from './components/content/ContentPanel'
import './components/controls.css'
import { Layout } from './components/Layout'
import { PreviewPanel } from './components/preview/PreviewPanel'
import { AppProvider } from './state/store'

export default function App() {
  return (
    <AppProvider>
      <Layout controls={<ContentPanel />} preview={<PreviewPanel />} />
    </AppProvider>
  )
}
