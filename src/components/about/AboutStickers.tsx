import { useState } from 'react'
import type { CSSProperties } from 'react'
import {
  ABOUT_STICKERS,
  type AboutSticker,
} from './aboutConfig'

type ImageStatus = 'loading' | 'loaded' | 'error'

type StickerStyle = CSSProperties & {
  '--about-sticker-width'?: string
  '--about-sticker-rotate'?: string
  '--about-sticker-hover-rotate'?: string
}

function Sticker({ sticker }: { sticker: AboutSticker }) {
  const [status, setStatus] = useState<ImageStatus>('loading')

  const style: StickerStyle = {
    '--about-sticker-width': sticker.width,
    '--about-sticker-rotate': `${sticker.rotate}deg`,
    '--about-sticker-hover-rotate': `${sticker.hoverRotate}deg`,
  }

  return (
    <div
      className={`about-sticker about-sticker--${sticker.side}`}
      data-about-sticker={sticker.id}
      style={style}
    >
      <div className="about-sticker__float">
        <div className="about-sticker__inner">
          <img
            className={`about-sticker__image${
              status === 'loaded' ? ' is-loaded' : ''
            }${status === 'error' ? ' is-error' : ''}`}
            src={sticker.src}
            alt={sticker.alt}
            width={sticker.intrinsicWidth}
            height={sticker.intrinsicHeight}
            loading="lazy"
            draggable={false}
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
          />
        </div>
      </div>
    </div>
  )
}

/**
 * Decorative flank stickers for the About section. They reuse the hero's
 * die-cut look (drop-shadow on the artwork, guarded against accidental drag)
 * but live on their own absolutely positioned layer.
 */
export function AboutStickers() {
  return (
    <div className="about-stickers">
      {ABOUT_STICKERS.map((sticker) => (
        <Sticker key={sticker.id} sticker={sticker} />
      ))}
    </div>
  )
}

export default AboutStickers
