import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { AboutStickers } from './AboutStickers'
import {
  ABOUT_DIRECTIONS,
  type AboutDirectionIcon,
} from './aboutConfig'
import './about.css'

gsap.registerPlugin(ScrollTrigger)

function SparkAccent() {
  return (
    <svg
      className="about-copy__accent about-copy__accent--spark"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 1.8c.55 4.55 3.65 7.65 8.2 8.2-4.55.55-7.65 3.65-8.2 8.2-.55-4.55-3.65-7.65-8.2-8.2 4.55-.55 7.65-3.65 8.2-8.2Z"
        fill="currentColor"
      />
    </svg>
  )
}

function HeartAccent() {
  return (
    <svg
      className="about-copy__accent about-copy__accent--heart"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 17.1S3.4 13.2 3.4 8.8A3.55 3.55 0 0 1 10 6.4a3.55 3.55 0 0 1 6.6 2.4c0 4.4-6.6 8.3-6.6 8.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DirectionIcon({ icon }: { icon: AboutDirectionIcon }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  return (
    <svg
      className="about-tag__icon-svg"
      viewBox="0 0 20 20"
      aria-hidden="true"
      focusable="false"
    >
      {icon === 'terminal' ? (
        <>
          <path d="m4 6 4.2 4L4 14" {...common} />
          <path d="M10.8 14h5.2" {...common} />
        </>
      ) : null}

      {icon === 'spark' ? (
        <>
          <path
            d="M10 2.1c.48 4 3.2 6.72 7.2 7.2-4 .48-6.72 3.2-7.2 7.2-.48-4-3.2-6.72-7.2-7.2 4-.48 6.72-3.2 7.2-7.2Z"
            {...common}
          />
          <circle cx="15.4" cy="15.2" r="1.1" fill="currentColor" />
        </>
      ) : null}

      {icon === 'browser' ? (
        <>
          <rect x="2.6" y="3.6" width="14.8" height="12.8" rx="2" {...common} />
          <path d="M2.9 7.3h14.2M9.9 7.3v9.1" {...common} />
          <path d="M5.4 5.5h.01M7.7 5.5h.01" {...common} />
        </>
      ) : null}

      {icon === 'bolt' ? (
        <path
          d="M11.6 2.2 4.3 11h4.1l-1 6.8 7.3-8.8h-4.1l1-6.8Z"
          {...common}
        />
      ) : null}
    </svg>
  )
}

interface AboutSectionProps {
  isIntroDone?: boolean
}

export function AboutSection({ isIntroDone = true }: AboutSectionProps) {
  const rootRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  // The intro scales [data-portfolio-shell-content], so every trigger start
  // computed while it is open is stale. Re-measure once the curtain is gone.
  useEffect(() => {
    if (!isIntroDone) {
      return
    }

    const frame = window.requestAnimationFrame(() => {
      // refresh() can re-measure pinned elements and nudge scroll; keep the
      // reader exactly where they were (normally the very top after intro).
      const scrollY = window.scrollY
      ScrollTrigger.refresh()
      if (window.scrollY !== scrollY) {
        window.scrollTo(0, scrollY)
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [isIntroDone])

  useLayoutEffect(() => {
    const root = rootRef.current

    if (!root || !isIntroDone || reducedMotion) {
      return
    }

    const eyebrowText = root.querySelector<HTMLElement>(
      '.about-eyebrow__text',
    )
    const eyebrowArrowPaths = Array.from(
      root.querySelectorAll<SVGPathElement>('.about-eyebrow__arrow path'),
    )
    const plate = root.querySelector<HTMLElement>('.about-plate')
    const meta = root.querySelector<HTMLElement>('.about-meta')
    const copy = root.querySelector<HTMLElement>('.about-copy')
    const tags = Array.from(
      root.querySelectorAll<HTMLElement>('.about-tag-pair__anim'),
    )
    const stickers = Array.from(
      root.querySelectorAll<HTMLElement>('.about-sticker__float'),
    )

    const context = gsap.context(() => {
      const introItems = [plate, meta].filter(
        (element): element is HTMLElement => element !== null,
      )

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 80%',
          once: true,
        },
      })

      if (introItems.length > 0) {
        timeline.fromTo(
          introItems,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.06 },
          0,
        )
      }

      // «about me!» is drawn like pencil lettering: the text wipes in from the
      // left, then the arrow traces itself along the path. It stays outside
      // the y/opacity cascade above so it reads as ink on the sheet.
      if (eyebrowText) {
        const pencil = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 84%',
            once: true,
          },
        })

        pencil.fromTo(
          eyebrowText,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.65,
            ease: 'power2.out',
          },
          0,
        )

        if (eyebrowArrowPaths.length > 0) {
          eyebrowArrowPaths.forEach((path) => {
            const length = path.getTotalLength()
            gsap.set(path, {
              strokeDasharray: length,
              strokeDashoffset: length,
            })
          })

          pencil.to(
            eyebrowArrowPaths,
            {
              strokeDashoffset: 0,
              duration: 0.55,
              ease: 'power2.inOut',
            },
            0.35,
          )
        }
      }

      if (copy) {
        timeline.fromTo(
          copy,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.1,
        )
      }

      if (tags.length > 0) {
        timeline.fromTo(
          tags,
          { y: 18, scale: 0.94, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.55,
            stagger: 0.08,
          },
          0.42,
        )
      }

      if (stickers.length > 0) {
        timeline.fromTo(
          stickers,
          { scale: 0.72, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            ease: 'back.out(1.6)',
            stagger: 0.12,
          },
          0.74,
        )
      }
    }, root)

    // Counter-phase desktop parallax. matchMedia keeps it responsive if the
    // viewport crosses the desktop breakpoint after mount.
    const media = gsap.matchMedia()

    media.add('(min-width: 1024px)', () => {
      if (stickers.length < 2) {
        return
      }

      const [left, right] = stickers

      gsap.fromTo(
        left,
        { y: 16 },
        {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        },
      )

      gsap.fromTo(
        right,
        { y: -16 },
        {
          y: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        },
      )
    })

    return () => {
      media.revert()
      context.revert()
    }
  }, [isIntroDone, reducedMotion])

  return (
    <section
      id="about"
      className="about-section"
      ref={rootRef}
      aria-labelledby="about-title"
    >
      <div className="about-eyebrow">
        <span className="about-eyebrow__text">about me!</span>
        <svg
          className="about-eyebrow__arrow"
          viewBox="0 0 64 34"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4 5.5C19 4.8 34 11.5 49 24.5"
            stroke="#262626"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="m41.2 24.2 8.6.8-2.6-8.2"
            stroke="#262626"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <AboutStickers />

      <div className="about-content">
        <div className="about-header">
          <h2 className="about-plate" id="about-title">
            what&rsquo;s up
          </h2>
          <p className="about-meta">
            ALEX · 17 Y.O. · CS STUDENT &amp; INDIE BUILDER
          </p>
        </div>

        <p className="about-copy">
          {
            'I’m not even sure what exactly to say about myself: I bring '
          }
          <span className="about-highlight about-highlight--yellow">
            bold ideas to life
          </span>
          {', striving to infuse a '}
          <span className="about-highlight about-highlight--mint">
            spark of vitality
          </span>
          <SparkAccent />
          {
            ' into every product I create—no matter how simple it might be on the inside. And, most importantly, I truly enjoy it.'
          }
          <HeartAccent />
        </p>

        <div className="about-tags">
          {ABOUT_DIRECTIONS.map((direction) => (
            <div
              className="about-tag-pair"
              key={direction.id}
              data-about-direction={direction.id}
            >
              <div className="about-tag-pair__anim">
                <div
                  className="about-tag about-tag--label stamp-shape"
                  style={{
                    backgroundColor: direction.background,
                    color: direction.color,
                  }}
                >
                  <span>{direction.label}</span>
                </div>

                <div
                  className="about-tag about-tag--icon stamp-shape"
                  style={{
                    backgroundColor: direction.background,
                    color: direction.color,
                  }}
                  aria-hidden="true"
                >
                  <DirectionIcon icon={direction.icon} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutSection
