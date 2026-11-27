import { useCallback, useEffect, useRef } from 'react'

interface UseIntroTriggersOptions {
  enabled: boolean
  onEnter: () => void
}

/**
 * Collects every way of entering the portfolio behind one guarded action.
 * Wheel, touch, keyboard and the CTA all funnel through the same callback, so
 * the transition can only start once.
 */
export function useIntroTriggers({
  enabled,
  onEnter,
}: UseIntroTriggersOptions): () => void {
  const hasTriggered = useRef(false)
  const enabledRef = useRef(enabled)
  const onEnterRef = useRef(onEnter)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    onEnterRef.current = onEnter
  }, [onEnter])

  const triggerEnter = useCallback(() => {
    if (hasTriggered.current || !enabledRef.current) {
      return
    }

    hasTriggered.current = true
    onEnterRef.current()
  }, [])

  useEffect(() => {
    let wheelDelta = 0
    let wheelResetTimer: number | undefined
    let touchStartY = 0

    const handleWheel = (event: WheelEvent) => {
      if (!enabledRef.current) {
        return
      }

      if (event.deltaY <= 0) {
        wheelDelta = 0
        return
      }

      if (event.deltaY > 30) {
        triggerEnter()
        return
      }

      wheelDelta += event.deltaY
      window.clearTimeout(wheelResetTimer)
      wheelResetTimer = window.setTimeout(() => {
        wheelDelta = 0
      }, 200)

      if (wheelDelta > 40) {
        triggerEnter()
      }
    }

    const handleTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? 0
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (!enabledRef.current) {
        return
      }

      const currentY = event.touches[0]?.clientY

      if (currentY !== undefined && touchStartY - currentY > 40) {
        triggerEnter()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!enabledRef.current || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      const isEnterKey =
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'Spacebar' ||
        event.key === 'ArrowDown'

      if (!isEnterKey) {
        return
      }

      event.preventDefault()
      triggerEnter()
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.clearTimeout(wheelResetTimer)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [triggerEnter])

  return triggerEnter
}

export default useIntroTriggers
