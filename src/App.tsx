import { ContentPanel } from './components/content/ContentPanel'
import './components/controls.css'
import { Layout } from './components/Layout'
import { PreviewPanel } from './components/preview/PreviewPanel'
import { ColorsSection } from './components/style/ColorsSection'
import { LogoSection } from './components/style/LogoSection'
import { SavedStylesSection } from './components/style/SavedStylesSection'
import { CornersSection, DotsSection } from './components/style/ShapeSections'
import { SizeSection } from './components/style/SizeSection'
import './components/style/style.css'
import { AppProvider } from './state/store'

export default function App() {
  return (
    <AppProvider>
      <Layout
        controls={
          <>
            <ContentPanel />
            <DotsSection />
            <CornersSection />
            <ColorsSection />
            <LogoSection />
            <SizeSection />
            <SavedStylesSection />
          </>
        }
        preview={<PreviewPanel />}
      />
    </AppProvider>
  )
}
