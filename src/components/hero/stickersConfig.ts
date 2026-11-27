export interface StickerPosition {
  top?: string
  left?: string
  right?: string
  bottom?: string
}

export interface HeroSticker {
  id: string
  src: string
  alt: string
  position: StickerPosition
  width: string
  rotate: number
  hoverRotate: number
  zIndex: number
  /** Parallax depth, 0 = static, 1 = full 6px travel. */
  depth: number
  intrinsicWidth: number
  intrinsicHeight: number
}

/**
 * Placeholder slots stay visible until the matching PNG in public/stickers/
 * has loaded, so dropping artwork in later needs no code changes.
 */
export const SHOW_STICKER_PLACEHOLDERS = true

/**
 * Four hero stickers, arranged as two loose columns on desktop. The remaining
 * artwork (pinball, Chrome) stays in public/stickers/ for later sections.
 */
export const HERO_STICKERS: HeroSticker[] = [
  {
    id: 'sticker-3',
    src: '/stickers/sticker-3.png',
    alt: 'Enter sticker with a staircase',
    position: { top: '23%', left: '4.5%' },
    width: 'clamp(84px, 8vw, 112px)',
    rotate: -8,
    hoverRotate: -3,
    zIndex: 4,
    depth: 0.55,
    intrinsicWidth: 512,
    intrinsicHeight: 464,
  },
  {
    id: 'sticker-2',
    src: '/stickers/sticker-2.png',
    alt: 'Escape sticker',
    position: { top: '26%', right: '4.5%' },
    width: 'clamp(88px, 8.5vw, 118px)',
    rotate: 10,
    hoverRotate: 4,
    zIndex: 5,
    depth: 0.9,
    intrinsicWidth: 512,
    intrinsicHeight: 441,
  },
  {
    id: 'sticker-1',
    src: '/stickers/sticker-1.png',
    alt: 'Hello, I am user friendly sticker',
    position: { top: '55%', left: '4.5%' },
    width: 'clamp(92px, 9.5vw, 132px)',
    rotate: -11,
    hoverRotate: -4,
    zIndex: 5,
    depth: 0.8,
    intrinsicWidth: 512,
    intrinsicHeight: 432,
  },
  {
    id: 'sticker-4',
    src: '/stickers/sticker-4.png',
    alt: 'Floppy disk sticker',
    position: { top: '66%', right: '5%' },
    width: 'clamp(76px, 7vw, 96px)',
    rotate: 6,
    hoverRotate: 2,
    zIndex: 3,
    depth: 1.15,
    intrinsicWidth: 501,
    intrinsicHeight: 512,
  },
]
