import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useIntroTriggers } from '../../hooks/useIntroTriggers'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { IsometricCubesScene } from './IsometricCubesScene'
import './intro.css'

interface IntroScreenProps {
  onComplete: () => void
}

const WORD_LETTERS = ['D', 'O', 'W', 'N']

export function IntroScreen({ onComplete }: IntroScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const moveRef = useRef<HTMLSpanElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const enteredRef = useRef(false)

  const [isCtaHovered, setIsCtaHovered] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const reducedMotion = useReducedMotion()

  // Плавное появление типографики и кнопки при открытии сайта
  useEffect(() => {
    if (reducedMotion) {
      return
    }

    const screen = screenRef.current
    const move = moveRef.current
    const cta = ctaRef.current
    const letters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null,
    )

    if (!screen || !move || !cta || letters.length === 0) {
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        letters,
        { y: 36, opacity: 0, rotateX: -24 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.9,
          stagger: 0.06,
          ease: 'power4.out',
          clearProps: 'transform',
        },
      )

      gsap.fromTo(
        move,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 0.65, duration: 0.7, delay: 0.16, ease: 'power3.out' },
      )

      gsap.fromTo(
        cta,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, delay: 0.28, ease: 'power3.out' },
      )
    }, screenRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleEnter = useCallback(() => {
    if (enteredRef.current) {
      return
    }

    enteredRef.current = true
    setIsExiting(true)
    setIsCtaHovered(false)

    const screen = screenRef.current
    const stage = stageRef.current
    const cta = ctaRef.current
    const move = moveRef.current
    const letters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null,
    )

    if (!screen || !stage || !cta || !move) {
      onComplete()
      return
    }

    // Останавливаем входные твины, если пользователь нажал Enter сразу после загрузки
    gsap.killTweensOf([cta, move, ...letters])

    const shellContent = document.querySelector<HTMLElement>(
      '[data-portfolio-shell-content]',
    )
    const navItems = Array.from(
      document.querySelectorAll<HTMLElement>('[data-portfolio-nav-item]'),
    )
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const complete = () => {
      timelineRef.current = null

      if (shellContent) {
        // At this point the shell is already at scale 1 / y 0. Drop only the
        // inline transform so sticky descendants are not trapped in a
        // transformed ancestor, and leave opacity/layout untouched.
        gsap.set(shellContent, { clearProps: 'transform,willChange' })
      }

      onComplete()
    }

    const timeline = gsap.timeline({
      defaults: { overwrite: 'auto' },
      onComplete: complete,
    })
    timelineRef.current = timeline

    if (prefersReduced) {
      timeline
        .to(cta, { y: 8, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0)
        .to(screen, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0)
        .to(
          navItems,
          {
            y: 0,
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
            stagger: 0.04,
          },
          0.1,
        )

      if (shellContent) {
        timeline.to(
          shellContent,
          { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' },
          0,
        )
      }
      return
    }

    if (shellContent) {
      gsap.set(shellContent, { scale: 0.93, y: 36, opacity: 0.45 })
    }

    // 1. Замах: кнопка и "move" уходят с легким расфокусом, пока 3D-куб сжимается
    timeline
      .to(
        cta,
        {
          y: 26,
          opacity: 0,
          filter: 'blur(4px)',
          duration: 0.38,
          ease: 'power3.in',
        },
        0,
      )
      .to(
        move,
        {
          y: -18,
          opacity: 0,
          letterSpacing: '0.52em',
          duration: 0.36,
          ease: 'power2.in',
        },
        0.04,
      )

      // 2. Буквы D-O-W-N уходят волной от центра с 3D-наклоном (синхронно со взрывом кубов)
      .to(
        letters,
        {
          yPercent: -40,
          scale: 1.09,
          rotateX: 26,
          opacity: 0,
          duration: 0.82,
          stagger: { each: 0.075, from: 'center' },
          ease: 'power3.inOut',
        },
        0.34,
      )

      // 3. Медленная тяжелая шторка со скруглением и мягкой тенью отрыва
      .to(
        screen,
        {
          yPercent: -100,
          borderBottomLeftRadius: '56px',
          borderBottomRightRadius: '56px',
          boxShadow: '0 28px 64px rgba(14, 14, 14, 0.09)',
          duration: 1.2,
          ease: 'expo.inOut',
        },
        0.62,
      )

      // 4. Появление навбара справа от логотипа
      .to(
        navItems,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.075,
        },
        1.05,
      )

    if (shellContent) {
      timeline.to(
        shellContent,
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'power3.out',
        },
        0.78,
      )
    }
  }, [onComplete])

  const triggerEnter = useIntroTriggers({
    enabled: !isExiting,
    onEnter: handleEnter,
  })

  useEffect(() => {
    return () => {
      timelineRef.current?.kill()
      timelineRef.current = null
    }
  }, [])

  return (
    <div
      ref={screenRef}
      className={`intro-screen${isExiting ? ' intro-screen--exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
    >
      <div className="intro-stage" ref={stageRef}>
        <IsometricCubesScene
          isCtaHovered={isCtaHovered}
          isExiting={isExiting}
          reducedMotion={reducedMotion}
          wordRef={wordRef}
        />

        <div className="intro-type">
          <span className="intro-move" ref={moveRef}>
            move
          </span>
          <span
            className="intro-word"
            ref={wordRef}
            aria-label="DOWN"
            style={{ perspective: '900px' }}
          >
            {WORD_LETTERS.map((char, index) => (
              <span
                key={`${char}-${index}`}
                ref={(el) => {
                  letterRefs.current[index] = el
                }}
                style={{
                  display: 'inline-block',
                  transformOrigin: '50% 60%',
                  willChange: 'transform, opacity',
                }}
              >
                {char}
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className="intro-cta-zone">
        <div className="intro-cta" ref={ctaRef}>
          <button
            type="button"
            className="intro-enter"
            onClick={triggerEnter}
            onPointerEnter={() => setIsCtaHovered(true)}
            onPointerLeave={() => setIsCtaHovered(false)}
            onFocus={() => setIsCtaHovered(true)}
            onBlur={() => setIsCtaHovered(false)}
            aria-label="Enter portfolio"
          >
            Enter
          </button>
          <p className="intro-hint">
            <span className="intro-hint__fine">scroll or click</span>
            <span className="intro-hint__coarse">swipe up or tap</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default IntroScreen