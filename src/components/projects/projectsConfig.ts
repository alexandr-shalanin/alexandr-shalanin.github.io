export interface ProjectTheme {
  /** Folder body background. */
  bg: string
  /** Primary copy colour. */
  text: string
  /** Description / secondary copy colour. */
  textMuted: string
  /** Folder tab background. */
  tabBg: string
  /** Folder tab text colour. */
  tabText: string
  /** 1px frame around the website preview. */
  previewBorder: string
}

export interface ProjectHeading {
  fontFamily: string
  fontWeight: number
  letterSpacing: string
  fontSize?: string
  lineHeight?: string
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize'
}

export interface Project {
  id: string
  tabLabel: string
  /** Short label used on narrow screens. */
  tabLabelCompact: string
  status: string
  statusColor: string
  title: string
  heading: ProjectHeading
  description: string
  url: string
  previewSrc: string
  theme: ProjectTheme
  /** Desktop tab offset from the folder's left edge. */
  tabOffsetDesktop: string
  /** Mobile tab offset; all tabs must stay visible inside ~350px. */
  tabOffsetMobile: string
}

/**
 * Add a project by appending another object: the stack, shuffle animation and
 * responsive tab offsets are all driven from this array.
 */
export const PROJECTS: Project[] = [
  {
    id: 'werk',
    tabLabel: '+ PROJECT 01 · WERK',
    tabLabelCompact: '01 · WERK',
    status: 'CONCEPT · E-COMMERCE',
    statusColor: '#161619',
    title: 'WERK',
    heading: {
      fontFamily: '"Michroma", sans-serif',
      fontWeight: 400,
      letterSpacing: '0.04em',
      fontSize: 'clamp(1.85rem, 3.3vw, 2.7rem)',
      lineHeight: '1.08',
      textTransform: 'uppercase',
    },
    description:
      'Concept storefront for a premium mechanical keyboard brand — precision industrial aesthetics, tactile product showcase, and clean UX.',
    url: 'https://werk-concept.vercel.app/',
    previewSrc: '/projects/werk.png',
    theme: {
      bg: '#FF6A2B',
      text: '#161619',
      textMuted: 'rgba(22, 22, 25, 0.78)',
      tabBg: '#FF6A2B',
      tabText: '#161619',
      previewBorder: 'rgba(22, 22, 25, 0.16)',
    },
    tabOffsetDesktop: '0px',
    tabOffsetMobile: '0%',
  },
  {
    id: 'lunne',
    tabLabel: '+ PROJECT 02 · LUNNE',
    tabLabelCompact: '02 · LUNNE',
    status: 'BETA · AI AGENTS',
    statusColor: '#7C5CFF',
    title: 'Lunne',
    heading: {
      fontFamily: '"Instrument Serif", Georgia, serif',
      fontWeight: 400,
      letterSpacing: '-0.01em',
      fontSize: 'clamp(2.65rem, 4.8vw, 4rem)',
      lineHeight: '0.98',
    },
    description:
      'Your personal team of autonomous AI agents — running tasks on your accounts, instructions, and schedule.',
    url: 'https://lunne-umber.vercel.app/',
    previewSrc: '/projects/lunne.png',
    theme: {
      bg: '#F4C94B',
      text: '#161619',
      textMuted: 'rgba(22, 22, 25, 0.76)',
      tabBg: '#F4C94B',
      tabText: '#161619',
      previewBorder: 'rgba(22, 22, 25, 0.14)',
    },
    tabOffsetDesktop: '210px',
    tabOffsetMobile: '33%',
  },
  {
    id: 'scribe',
    tabLabel: '+ PROJECT 03 · SCRIBE',
    tabLabelCompact: '03 · SCRIBE',
    status: 'LIVE · WEB APP',
    statusColor: '#26B877',
    title: 'Scribe',
    heading: {
      fontFamily: '"Golos Text", Arial, sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.03em',
    },
    description:
      'From lab assignments to formatted Word documents — builder, code runner, and plugins in one workspace.',
    url: 'https://scribe-website-kappa.vercel.app',
    previewSrc: '/projects/scribe.png',
    theme: {
      bg: '#161619',
      text: '#FAF9F6',
      textMuted: 'rgba(250, 249, 246, 0.72)',
      tabBg: '#161619',
      tabText: '#FAF9F6',
      previewBorder: 'rgba(255, 255, 255, 0.14)',
    },
    tabOffsetDesktop: '420px',
    tabOffsetMobile: '66%',
  },
]

export const DEFAULT_PROJECT_ID = PROJECTS[0].id
