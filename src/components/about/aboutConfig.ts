export type AboutDirectionIcon = 'terminal' | 'spark' | 'browser' | 'bolt'

export interface AboutDirection {
  id: string
  label: string
  background: string
  color: string
  icon: AboutDirectionIcon
}

/** The four coloured "postage stamp" labels under the handwritten paragraph. */
export const ABOUT_DIRECTIONS: AboutDirection[] = [
  {
    id: 'backend',
    label: 'Backend & APIs',
    background: '#F5C947',
    color: '#1A1606',
    icon: 'terminal',
  },
  {
    id: 'ai',
    label: 'AI Agents & Tools',
    background: '#26B877',
    color: '#FFFFFF',
    icon: 'spark',
  },
  {
    id: 'web',
    label: 'Full-Stack Web',
    background: '#F25587',
    color: '#FFFFFF',
    icon: 'browser',
  },
  {
    id: 'automation',
    label: 'Automation & Bots',
    background: '#4A6CF7',
    color: '#FFFFFF',
    icon: 'bolt',
  },
]

export type AboutStickerSide = 'left' | 'right'

export interface AboutSticker {
  id: string
  src: string
  alt: string
  side: AboutStickerSide
  width: string
  rotate: number
  hoverRotate: number
  intrinsicWidth: number
  intrinsicHeight: number
  /** Desktop scroll parallax end offset in px; the two stickers move in counter-phase. */
  parallax: number
}

/**
 * The two PNGs that are not used by HERO_STICKERS: the pinball machine
 * (sticker-6) and the Chrome die-cut (sticker-5).
 */
export const ABOUT_STICKERS: AboutSticker[] = [
  {
    id: 'pinball',
    src: '/stickers/sticker-6.png',
    alt: 'Retro pinball machine sticker',
    side: 'left',
    width: 'clamp(128px, 13.5vw, 182px)',
    rotate: -8,
    hoverRotate: -3,
    intrinsicWidth: 357,
    intrinsicHeight: 512,
    parallax: -18,
  },
  {
    id: 'chrome',
    src: '/stickers/sticker-5.png',
    alt: 'Chrome browser sticker',
    side: 'right',
    width: 'clamp(118px, 12.5vw, 168px)',
    rotate: 7,
    hoverRotate: 3,
    intrinsicWidth: 512,
    intrinsicHeight: 512,
    parallax: 16,
  },
]
