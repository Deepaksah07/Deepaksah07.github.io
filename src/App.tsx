import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { About } from './components/About'
import { CaseStudy } from './components/CaseStudy'
import { Certificates } from './components/Certificates'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Experience } from './components/Experience'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Lightbox } from './components/Lightbox'
import { Skills } from './components/Skills'
import { Work } from './components/Work'
import { startScroll } from './lib/scroll'
import { trackScenes } from './lib/stage'

const DataScene = lazy(() => import('./scene/DataScene'))

export function App() {
  // The page is pre-rendered as plain HTML; the 3D scene joins once it runs in a browser.
  const [inBrowser, setInBrowser] = useState(false)
  useEffect(() => {
    setInBrowser(true)
    const stopScroll = startScroll()
    const stopTracking = trackScenes()
    return () => {
      stopScroll()
      stopTracking()
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {inBrowser && (
        <Suspense fallback={null}>
          <DataScene />
        </Suspense>
      )}
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Work />
        <Experience />
        <Education />
        <Certificates />
        <Contact />
      </main>
      <Footer />
      <CaseStudy />
      <Lightbox />
    </MotionConfig>
  )
}
