import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ProjectFolder } from './ProjectFolder'
import {
  getFolderZIndex,
  getStackLayout,
  type StackLayout,
} from './folderLayout'
import {
  DEFAULT_PROJECT_ID,
  PROJECTS,
} from './projectsConfig'
import './projects.css'

gsap.registerPlugin(ScrollTrigger)

const LIFT_DURATION = 0.18
const SETTLE_DURATION = 0.36
const REAR_SETTLE_DURATION = 0.38

interface ProjectsSectionProps {
  isIntroDone?: boolean
}

export function ProjectsSection({
  isIntroDone = true,
}: ProjectsSectionProps) {
  const rootRef = useRef<HTMLElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const folderRefs = useRef(new Map<string, HTMLElement>())
  const activeIdRef = useRef(DEFAULT_PROJECT_ID)
  const isAnimatingRef = useRef(false)
  const shuffleRef = useRef<gsap.core.Timeline | null>(null)

  const [activeId, setActiveId] = useState(DEFAULT_PROJECT_ID)
  const [containerWidth, setContainerWidth] = useState(() =>
    typeof window === 'undefined' ? 0 : window.innerWidth,
  )
  const reducedMotion = useReducedMotion()

  const layout = useMemo(
    () => getStackLayout(containerWidth, activeId),
    [containerWidth, activeId],
  )

  const registerFolder = useCallback(
    (id: string, node: HTMLElement | null) => {
      if (node) {
        folderRefs.current.set(id, node)
      } else {
        folderRefs.current.delete(id)
      }
    },
    [],
  )

  const resolveLayout = useCallback(
    (frontId: string): StackLayout =>
      getStackLayout(containerWidth, frontId),
    [containerWidth],
  )

  const applyLayerOrder = useCallback(
    (frontId: string) => {
      const frontLayout = resolveLayout(frontId)

      PROJECTS.forEach((project) => {
        const node = folderRefs.current.get(project.id)

        if (!node) {
          return
        }

        gsap.set(node, {
          zIndex: getFolderZIndex(project.id, frontId, frontLayout),
        })
      })
    },
    [resolveLayout],
  )

  const applyRestingPositions = useCallback(
    (frontId: string) => {
      const frontLayout = resolveLayout(frontId)

      PROJECTS.forEach((project) => {
        const node = folderRefs.current.get(project.id)

        if (!node) {
          return
        }

        gsap.set(node, {
          y: 0,
          scale: 1,
          zIndex: getFolderZIndex(project.id, frontId, frontLayout),
        })
      })
    },
    [resolveLayout],
  )

  // Measure the real stack width; the grid recomputes from it on every resize.
  useLayoutEffect(() => {
    const stack = stackRef.current

    if (!stack) {
      return
    }

    const applyWidth = (width: number) => {
      setContainerWidth((previous) =>
        Math.abs(previous - width) < 0.5 ? previous : width,
      )
    }

    applyWidth(stack.clientWidth)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]

      if (entry) {
        applyWidth(entry.contentRect.width)
      }
    })

    observer.observe(stack)

    return () => observer.disconnect()
  }, [])

  // Place the stack before the first paint once the shell is interactive.
  useLayoutEffect(() => {
    if (!isIntroDone || isAnimatingRef.current) {
      return
    }

    applyRestingPositions(activeId)
  }, [
    activeId,
    containerWidth,
    isIntroDone,
    reducedMotion,
    applyRestingPositions,
  ])

  // The intro scales [data-portfolio-shell-content]; re-measure once it closes.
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

  // Stack entrance: rises into the sheet once, aligned with the About rhythm.
  useLayoutEffect(() => {
    const root = rootRef.current
    const stack = stackRef.current

    if (!root || !stack || !isIntroDone) {
      return
    }

    if (reducedMotion) {
      gsap.set(stack, { clearProps: 'opacity,transform' })
      return
    }

    const eyebrowText = root.querySelector<HTMLElement>(
      '.projects-eyebrow__text',
    )
    const eyebrowArrowPaths = Array.from(
      root.querySelectorAll<SVGPathElement>('.projects-eyebrow__arrow path'),
    )

    const context = gsap.context(() => {
      gsap.fromTo(
        stack,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true,
          },
        },
      )

      // «selected work!» follows the same pencil logic as the About eyebrow:
      // text wipes left-to-right, then the thin arrow draws itself.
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
    }, root)

    return () => context.revert()
  }, [isIntroDone, reducedMotion])

  // A live reduced-motion switch should never leave a shuffle in flight.
  useEffect(() => {
    if (!reducedMotion) {
      return
    }

    shuffleRef.current?.kill()
    shuffleRef.current = null
    isAnimatingRef.current = false
    stackRef.current?.classList.remove('is-shuffling')
    applyRestingPositions(activeIdRef.current)
  }, [reducedMotion, applyRestingPositions])

  useEffect(() => {
    const stack = stackRef.current

    return () => {
      shuffleRef.current?.kill()
      shuffleRef.current = null
      isAnimatingRef.current = false
      stack?.classList.remove('is-shuffling')
    }
  }, [])

  const handleSelect = useCallback(
    (id: string) => {
      if (id === activeIdRef.current || isAnimatingRef.current) {
        return
      }

      const previousId = activeIdRef.current
      const nextNode = folderRefs.current.get(id)
      const previousNode = folderRefs.current.get(previousId)

      activeIdRef.current = id

      if (!nextNode || !previousNode || reducedMotion) {
        setActiveId(id)
        applyRestingPositions(id)
        return
      }

      const currentLayout = resolveLayout(previousId)
      const comesFromRearRow =
        (currentLayout.folders[id]?.rowDepth ?? 0) > 0

      // A folder from the rear row travels further so the row swap reads
      // clearly; a folder already in the front row gets the lighter shuffle.
      const liftY = comesFromRearRow ? -22 : -18
      const dipY = comesFromRearRow ? 10 : 8
      const dipScale = comesFromRearRow ? 0.985 : 0.99
      const settleDuration = comesFromRearRow
        ? REAR_SETTLE_DURATION
        : SETTLE_DURATION

      isAnimatingRef.current = true
      stackRef.current?.classList.add('is-shuffling')

      const timeline = gsap.timeline({
        onComplete: () => {
          gsap.set(nextNode, { y: 0, scale: 1 })
          gsap.set(previousNode, { y: 0, scale: 1 })

          isAnimatingRef.current = false
          shuffleRef.current = null
          stackRef.current?.classList.remove('is-shuffling')
        },
      })

      shuffleRef.current = timeline

      // Phase 1 — the incoming folder is pulled up, the front one dips.
      timeline.to(
        nextNode,
        { y: liftY, duration: LIFT_DURATION, ease: 'power2.out' },
        0,
      )
      timeline.to(
        previousNode,
        {
          y: dipY,
          scale: dipScale,
          duration: LIFT_DURATION,
          ease: 'power2.out',
        },
        0,
      )

      // Phase switch — rows swap depth and layers at the apex of the lift.
      timeline.call(
        () => {
          applyLayerOrder(id)
          setActiveId(id)
        },
        undefined,
        LIFT_DURATION,
      )

      // Phase 2 — every folder settles back onto its new resting row.
      timeline.to(
        nextNode,
        {
          y: 0,
          scale: 1,
          duration: settleDuration,
          ease: 'power3.out',
        },
        LIFT_DURATION,
      )
      timeline.to(
        previousNode,
        {
          y: 0,
          scale: 1,
          duration: settleDuration,
          ease: 'power3.out',
        },
        LIFT_DURATION,
      )
    },
    [applyLayerOrder, applyRestingPositions, reducedMotion, resolveLayout],
  )

  const stackClassName = `folders-stack${
    layout.totalRows > 1 ? ' is-multrow' : ''
  }`

  return (
    <section
      id="projects"
      className="projects-section"
      ref={rootRef}
      aria-labelledby="projects-title"
    >
      <div className="projects-header">
        <h2 className="projects-eyebrow" id="projects-title">
          <span className="projects-eyebrow__text">selected work!</span>
          <svg
            className="projects-eyebrow__arrow"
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
        </h2>
        <span className="projects-hint" aria-hidden="true">
          CLICK A TAB TO SWITCH
        </span>
      </div>

      <div
        className={stackClassName}
        ref={stackRef}
        data-total-rows={layout.totalRows}
        data-cols={layout.cols}
      >
        {PROJECTS.map((project) => (
          <ProjectFolder
            key={project.id}
            ref={(node) => registerFolder(project.id, node)}
            project={project}
            layout={layout.folders[project.id]}
            isActive={project.id === activeId}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </section>
  )
}

export default ProjectsSection
