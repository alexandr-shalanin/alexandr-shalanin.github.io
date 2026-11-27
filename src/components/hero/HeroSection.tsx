import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { HeroStickers } from './HeroStickers'
import './hero.css'

const HERO_CTA = {
  label: 'VIEW PROJECTS',
  href: '#projects',
} as const

const BLOOM_ANGLES = Array.from({ length: 8 }, (_, index) => index * 45)

function ScriptUnderline() {
  return (
    <svg
      className="hero-script__underline"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 6.8C30 2.4 72 2.8 117.5 6.2"
        stroke="#2B2B2B"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TargetIcon() {
  return (
    <svg
      className="hero-slogan__icon hero-slogan__icon--target"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="8.7" stroke="#22B59B" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.1" stroke="#22B59B" strokeWidth="2" />
      <circle cx="12" cy="12" r="1.35" fill="#22B59B" />
    </svg>
  )
}

function BloomIcon() {
  return (
    <svg
      className="hero-slogan__icon hero-slogan__icon--bloom"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {BLOOM_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="12"
          cy="5.5"
          rx="2.1"
          ry="4.1"
          fill="#F45D8B"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="2.5" fill="#F45D8B" />
    </svg>
  )
}

function CtaArrow() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5 1.4v6.7M2.3 5.6 5 8.3l2.7-2.7"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DrawnArrow({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      className={`hero-name-arrow${
        flipped ? ' hero-name-arrow--right' : ' hero-name-arrow--left'
      }`}
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M17.8 3.4C15.1 8.8 11.2 12.9 5.4 17.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M5.4 11v6.4h6.6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface HeroSectionProps {
  isReady: boolean
}

export function HeroSection({ isReady }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const root = rootRef.current

    if (!root || !isReady) {
      return
    }

    const script = root.querySelector<HTMLElement>('.hero-script')
    const frame = root.querySelector<HTMLElement>('.hero-name-frame')
    const badges = Array.from(
      root.querySelectorAll<HTMLElement>('.hero-badge-anim'),
    )
    const status = root.querySelector<HTMLElement>('.hero-status-anim')
    const slogan = root.querySelector<HTMLElement>('.hero-slogan')
    const cta = root.querySelector<HTMLElement>('.hero-cta-anim')
    const stickers = Array.from(
      root.querySelectorAll<HTMLElement>('.hero-sticker__float'),
    )

    if (reducedMotion) {
      const elements = [script, frame, ...badges, status, slogan, cta, ...stickers]
        .filter((element): element is HTMLElement => element !== null)

      gsap.set(elements, { clearProps: 'opacity,transform' })
      return
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
      })

      if (script && frame) {
        timeline.fromTo(
          [script, frame],
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7 },
          0,
        )
      }

      const badgeTargets = [
        ...badges,
        ...(status ? [status] : []),
      ]

      if (badgeTargets.length > 0) {
        timeline.fromTo(
          badgeTargets,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.06 },
          0.12,
        )
      }

      const copyTargets = [slogan, cta].filter(
        (element): element is HTMLElement => element !== null,
      )

      if (copyTargets.length > 0) {
        timeline.fromTo(
          copyTargets,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7 },
          0.22,
        )
      }

      if (stickers.length > 0) {
        timeline.fromTo(
          stickers,
          { opacity: 0, scale: 0.7, y: 12 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.7,
            ease: 'back.out(1.7)',
            stagger: 0.09,
          },
          0.34,
        )
      }
    }, root)

    return () => context.revert()
  }, [isReady, reducedMotion])

  useEffect(() => {
    const root = rootRef.current

    if (!root || reducedMotion) {
      return
    }

    const hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)')

    if (!hoverCapable.matches) {
      return
    }

    let frame = 0
    let targetX = 0
    let targetY = 0

    const apply = () => {
      frame = 0
      root.style.setProperty('--hero-parallax-x', `${targetX.toFixed(2)}px`)
      root.style.setProperty('--hero-parallax-y', `${targetY.toFixed(2)}px`)
    }

    const schedule = () => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(apply)
      }
    }

    const handleMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()

      if (rect.width === 0 || rect.height === 0) {
        return
      }

      const nx = (event.clientX - rect.left) / rect.width - 0.5
      const ny = (event.clientY - rect.top) / rect.height - 0.5

      targetX = -nx * 12
      targetY = -ny * 12
      schedule()
    }

    const handleLeave = () => {
      targetX = 0
      targetY = 0
      schedule()
    }

    root.addEventListener('pointermove', handleMove)
    root.addEventListener('pointerleave', handleLeave)

    return () => {
      root.removeEventListener('pointermove', handleMove)
      root.removeEventListener('pointerleave', handleLeave)

      if (frame !== 0) {
        window.cancelAnimationFrame(frame)
      }

      root.style.removeProperty('--hero-parallax-x')
      root.style.removeProperty('--hero-parallax-y')
    }
  }, [reducedMotion])

  return (
    <section
      className="hero"
      ref={rootRef}
      data-ready={isReady ? 'true' : 'false'}
      aria-labelledby="hero-name"
    >
      <HeroStickers />

      <div className="hero__content">
        <div className="hero-script">
          <span className="hero-script__text">my name is</span>
          <ScriptUnderline />
        </div>

        <div className="hero-name-block">
          <div className="hero-name-wrap">
            <div className="hero-name-frame">
              <h1 className="hero-name" id="hero-name">
                ALEX
              </h1>
            </div>

            <div className="hero-badges">
              <div className="hero-badge-slot hero-badge-slot--python">
                <div className="hero-badge-anim">
                  <span className="hero-badge hero-badge--python">PYTHON</span>
                </div>
              </div>

              <div className="hero-badge-slot hero-badge-slot--fastapi">
                <div className="hero-badge-anim">
                  <span className="hero-badge hero-badge--fastapi">FASTAPI</span>
                </div>
              </div>

              <div className="hero-badge-slot hero-badge-slot--postgres">
                <div className="hero-badge-anim">
                  <span className="hero-badge hero-badge--postgres">
                    PostgreSQL
                  </span>
                </div>
              </div>

              <div className="hero-badge-slot hero-badge-slot--typescript">
                <div className="hero-badge-anim">
                  <span className="hero-badge hero-badge--typescript">
                    TypeScript
                  </span>
                </div>
              </div>
            </div>

            <DrawnArrow />
            <DrawnArrow flipped />
          </div>

          <div className="hero-status-anim">
            <p className="hero-status">
              <span className="hero-status__dot" aria-hidden="true" />
              BACKEND · AI TOOLS · WEB SYSTEMS
            </p>
          </div>
        </div>

        <p className="hero-slogan">
          <span className="hero-slogan__line">
            Highly complex systems, <TargetIcon />
          </span>
          <span className="hero-slogan__line">
            in the most beautiful way. <BloomIcon />
          </span>
        </p>

        <div className="hero-cta-anim">
          <a
            className="hero-cta"
            href={HERO_CTA.href}
            onClick={(event) => {
              if (reducedMotion) {
                return
              }

              const target = document.getElementById('projects')

              if (!target) {
                return
              }

              event.preventDefault()
              target.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <span className="hero-cta__mark" aria-hidden="true">
              <CtaArrow />
            </span>
            <span className="hero-cta__label">{HERO_CTA.label}</span>
          </a>
        </div>
      </div>

      <svg
        className="hero-divider"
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
    </section>
  )
}

export default HeroSection
