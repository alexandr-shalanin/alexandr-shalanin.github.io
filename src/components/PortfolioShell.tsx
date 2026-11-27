import { useEffect, useRef } from 'react'
import { AboutSection } from './about/AboutSection'
import { Footer } from './footer/Footer'
import { HeroSection } from './hero/HeroSection'
import { Navbar } from './layout/Navbar'
import { ProjectsSection } from './projects/ProjectsSection'
import './PortfolioShell.css'

interface PortfolioShellProps {
  introActive: boolean
  heroReady: boolean
}

/**
 * Portfolio foundation. The intro curtain lifts over this shell; the content
 * root keeps data-portfolio-shell-content so the existing transition keeps
 * working without changes.
 */
export function PortfolioShell({ introActive, heroReady }: PortfolioShellProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (introActive) {
      return
    }

    const content = contentRef.current

    if (content) {
      content.style.transform = ''
      content.style.opacity = ''
    }

    document
      .querySelectorAll<HTMLElement>('[data-portfolio-nav-item]')
      .forEach((item) => {
        item.style.transform = ''
        item.style.opacity = ''
      })
  }, [introActive])

  return (
    <main
      className={`portfolio-shell${introActive ? ' is-intro' : ''}`}
      inert={introActive ? true : undefined}
    >
      <Navbar />

      <div className="portfolio-backdrop">
        <div className="portfolio-sheet">
          <div
            className="portfolio-shell__content"
            data-portfolio-shell-content
            ref={contentRef}
          >
            <HeroSection isReady={heroReady} />
            <AboutSection isIntroDone={!introActive} />
            <ProjectsSection isIntroDone={!introActive} />
            <Footer isIntroDone={!introActive} />
          </div>
        </div>
      </div>
    </main>
  )
}

export default PortfolioShell
