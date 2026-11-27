import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import './footer.css'

gsap.registerPlugin(ScrollTrigger)

const EMAIL = 'alexandr.shalanin.dev@gmail.com'
const GITHUB_URL = 'https://github.com/alexandr-shalanin'

function copyWithFallback(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)

  let copied = false

  try {
    textarea.select()
    copied = document.execCommand('copy')
  } catch {
    copied = false
  } finally {
    document.body.removeChild(textarea)
  }

  return copied
}

function GitHubIcon() {
  return (
    <svg
      className="footer-github__icon"
      viewBox="0 0 16 16"
      width="17"
      height="17"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

interface FooterProps {
  isIntroDone?: boolean
}

export function Footer({ isIntroDone = true }: FooterProps) {
  const rootRef = useRef<HTMLElement>(null)
  const copyTimeoutRef = useRef<number | null>(null)
  const [copied, setCopied] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  // The intro scales the sheet, so triggers measured before it closes are stale.
  useEffect(() => {
    if (!isIntroDone) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })

    return () => window.cancelAnimationFrame(frame)
  }, [isIntroDone])

  useLayoutEffect(() => {
    const root = rootRef.current
    const cta = root?.querySelector<HTMLElement>('.footer-cta')

    if (!root || !cta || !isIntroDone) {
      return
    }

    if (reducedMotion) {
      gsap.set(cta, { clearProps: 'opacity,transform' })
      return
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        cta,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 88%',
            once: true,
          },
        },
      )
    }, root)

    return () => context.revert()
  }, [isIntroDone, reducedMotion])

  const handleCopy = async () => {
    let copiedSuccessfully = false

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL)
        copiedSuccessfully = true
      }
    } catch {
      copiedSuccessfully = false
    }

    if (!copiedSuccessfully) {
      copiedSuccessfully = copyWithFallback(EMAIL)
    }

    if (!copiedSuccessfully) {
      return
    }

    setCopied(true)

    if (copyTimeoutRef.current !== null) {
      window.clearTimeout(copyTimeoutRef.current)
    }

    copyTimeoutRef.current = window.setTimeout(() => {
      copyTimeoutRef.current = null
      setCopied(false)
    }, 2000)
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <footer
      id="contact"
      className="portfolio-footer"
      ref={rootRef}
      aria-labelledby="footer-title"
    >
      <svg
        className="footer-divider"
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M0 12C300 20 900 20 1200 12"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="footer-cta">
        <p className="footer-status">
          <span className="footer-status__dot" aria-hidden="true" />
          <span>OPEN FOR WORK &amp; COLLABORATIONS</span>
        </p>

        <h2 className="footer-title" id="footer-title">
          <span className="footer-title__line">Let&rsquo;s bring your</span>
          <span className="footer-title__line">
            <span className="footer-highlight">boldest idea</span> to life.
          </span>
        </h2>

        <p className="footer-subtitle">
          Have a project in mind, a cool team, or just want to say hi? Drop a
          line.
        </p>

        <div className="footer-contacts">
          <div className="footer-email-pill">
            <a className="footer-email-link" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>

            <button
              type="button"
              className={`footer-copy${copied ? ' is-copied' : ''}`}
              onClick={handleCopy}
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
              aria-live="polite"
            >
              {copied ? 'COPIED ✓' : 'COPY'}
            </button>
          </div>

          <a
            className="footer-github-btn"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitHubIcon />
            <span>GITHUB</span>
            <span className="footer-github__arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p className="footer-bottom__copyright">© 2026 ALEXANDR SHALANIN</p>
        <p className="footer-bottom__note" aria-hidden="true">
          built with curiosity
        </p>
        <button
          type="button"
          className="footer-top-btn"
          onClick={scrollToTop}
        >
          <span>BACK TO TOP</span>
          <span className="footer-top-btn__arrow" aria-hidden="true">
            ↑
          </span>
        </button>
      </div>
    </footer>
  )
}

export default Footer
