import { useId, useLayoutEffect, useRef } from 'react'
import './BrandMark.css'

/**
 * The fixed identity lockup. It sits above the intro curtain and survives the
 * transition, becoming the anchor for the portfolio navigation.
 */
export function BrandMark() {
  const rootRef = useRef<HTMLDivElement>(null)
  const maskId = `brand-cutout-${useId().replace(/:/g, '')}`

  useLayoutEffect(() => {
    const element = rootRef.current

    if (!element) {
      return
    }

    let alive = true
    const root = document.documentElement

    const updateAnchor = () => {
      if (!alive) {
        return
      }

      root.style.setProperty(
        '--brand-mark-right',
        `${element.getBoundingClientRect().right}px`,
      )
    }

    updateAnchor()

    const observer = new ResizeObserver(updateAnchor)
    observer.observe(element)
    window.addEventListener('resize', updateAnchor)
    document.fonts?.ready.then(updateAnchor).catch(() => undefined)

    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener('resize', updateAnchor)
      root.style.removeProperty('--brand-mark-right')
    }
  }, [])

  return (
    <div className="brand-mark" ref={rootRef}>
      <svg
        className="brand-mark__logo"
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <mask id={maskId}>
            <rect width="28" height="28" fill="white" />
            <path d="M16.2 14.1 23.2 10.1v4.5l-7 4v-4.5Z" fill="black" />
          </mask>
        </defs>
        <path
          d="M14 1.8c.38 0 .75.1 1.08.29l9.34 5.4A2.4 2.4 0 0 1 26 10.18v7.64a2.4 2.4 0 0 1-1.58 2.69l-9.34 5.4a2.16 2.16 0 0 1-2.16 0l-9.34-5.4A2.4 2.4 0 0 1 2 17.82v-7.64a2.4 2.4 0 0 1 1.58-2.69l9.34-5.4c.33-.19.7-.29 1.08-.29Z"
          fill="#0E0E0E"
          mask={`url(#${maskId})`}
        />
      </svg>
      <span className="brand-mark__name">Alexandr Shalanin</span>
    </div>
  )
}

export default BrandMark
