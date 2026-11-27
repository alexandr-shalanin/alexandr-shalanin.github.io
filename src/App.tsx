import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { PortfolioShell } from './components/PortfolioShell'
import { BrandMark } from './components/intro/BrandMark'
import { IntroScreen } from './components/intro/IntroScreen'

const INTRO_STORAGE_KEY = 'portfolio_intro_seen'

function shouldShowIntro(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)

    if (params.get('intro') === '1') {
      return true
    }

    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1'
  } catch {
    return true
  }
}

export default function App() {
  const [introActive, setIntroActive] = useState(shouldShowIntro)
  const [heroReady, setHeroReady] = useState(
    () =>
      !introActive ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (!introActive || heroReady) {
      return
    }

    const screen = document.querySelector<HTMLElement>('.intro-screen')

    if (!screen) {
      return
    }

    const isCurtainOpening = () =>
      Boolean(screen.style.transform && screen.style.transform !== 'none')

    const observer = new MutationObserver(() => {
      if (!isCurtainOpening()) {
        return
      }

      setHeroReady(true)
      observer.disconnect()
    })

    observer.observe(screen, {
      attributes: true,
      attributeFilter: ['style'],
    })

    return () => observer.disconnect()
  }, [introActive, heroReady])

  useLayoutEffect(() => {
    if (!introActive) {
      return
    }

    const html = document.documentElement
    const body = document.body
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      htmlTouchAction: html.style.touchAction,
      bodyTouchAction: body.style.touchAction,
    }

    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    html.style.touchAction = 'none'
    body.style.touchAction = 'none'

    return () => {
      // Keep the document pinned to the top while the scroll lock is still in
      // place, then release overflow. scrollbar-gutter: stable prevents the
      // sheet width from changing when the scrollbar track appears.
      window.scrollTo(0, 0)
      html.style.overflow = previous.htmlOverflow
      body.style.overflow = previous.bodyOverflow
      html.style.touchAction = previous.htmlTouchAction
      body.style.touchAction = previous.bodyTouchAction
    }
  }, [introActive])

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
    } catch {
      // Storage can be unavailable in private browsing; the intro still closes.
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    setHeroReady(true)
    setIntroActive(false)
  }, [])

  return (
    <>
      <PortfolioShell introActive={introActive} heroReady={heroReady} />
      <BrandMark />
      {introActive ? <IntroScreen onComplete={handleIntroComplete} /> : null}
    </>
  )
}
