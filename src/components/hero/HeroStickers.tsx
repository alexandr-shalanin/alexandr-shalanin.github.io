import { useState } from 'react'
import type { CSSProperties } from 'react'
import {
  HERO_STICKERS,
  SHOW_STICKER_PLACEHOLDERS,
  type HeroSticker,
} from './stickersConfig'

type ImageStatus = 'loading' | 'loaded' | 'error'

type StickerStyle = CSSProperties & {
  '--sticker-top'?: string
  '--sticker-left'?: string
  '--sticker-right'?: string
  '--sticker-bottom'?: string
  '--sticker-width'?: string
  '--sticker-depth'?: number
}

type StickerInnerStyle = CSSProperties & {
  '--sticker-rotate'?: string
  '--sticker-hover-rotate'?: string
}

function Sticker({ sticker }: { sticker: HeroSticker }) {
  const [status, setStatus] = useState<ImageStatus>('loading')

  const style: StickerStyle = {
    '--sticker-top': sticker.position.top,
    '--sticker-left': sticker.position.left,
    '--sticker-right': sticker.position.right,
    '--sticker-bottom': sticker.position.bottom,
    '--sticker-width': sticker.width,
    '--sticker-depth': sticker.depth,
    zIndex: sticker.zIndex,
  }

  const innerStyle: StickerInnerStyle = {
    '--sticker-rotate': `${sticker.rotate}deg`,
    '--sticker-hover-rotate': `${sticker.hoverRotate}deg`,
  }

  const showPlaceholder =
    SHOW_STICKER_PLACEHOLDERS && status !== 'loaded'

  return (
    <div
      className="hero-sticker"
      data-sticker={sticker.id}
      style={style}
    >
      <div className="hero-sticker__float">
        <div className="hero-sticker__inner" style={innerStyle}>
          <img
            className={`hero-sticker__image${
              status === 'loaded' ? ' is-loaded' : ''
            }${status === 'error' ? ' is-error' : ''}`}
            src={sticker.src}
            alt={sticker.alt}
            width={sticker.intrinsicWidth}
            height={sticker.intrinsicHeight}
            draggable={false}
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
          />

          {showPlaceholder ? (
            <div className="hero-sticker__placeholder" aria-hidden="true">
              <span>{sticker.id}.png</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/**
 * Decorative sticker layer. Slots come from stickersConfig.ts and fall back to
 * dashed placeholders until the PNG files are available.
 */
export function HeroStickers() {
  return (
    <div className="hero-stickers">
      {HERO_STICKERS.map((sticker) => (
        <Sticker key={sticker.id} sticker={sticker} />
      ))}
    </div>
  )
}

export default HeroStickers
