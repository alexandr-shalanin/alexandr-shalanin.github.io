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
  /** Full tab label used from 640px up. */
  tabLabelDesktop: string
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
}

/**
 * Add a project anywhere in this array: the stack, row packing and shuffle
 * animation are all driven from it. The first project is active by default.
 */
export const PROJECTS: Project[] = [
  {
    id: 'solene',
    tabLabelDesktop: '+ 01 · SOLENE',
    tabLabelCompact: '01 · SOLENE',
    status: 'CONCEPT · BRAND SITE',
    statusColor: '#161619',
    title: 'Solene',
    heading: {
      fontFamily: '"Huninn", sans-serif',
      fontWeight: 400,
      letterSpacing: '-0.02em',
      fontSize: 'clamp(2.1rem, 4vw, 3.25rem)',
      lineHeight: '1.05',
    },
    description:
      'Calm, airy brand concept built around refined typography, soft motion, and clean product storytelling.',
    url: 'https://solene-concept.vercel.app',
    previewSrc: '/projects/solene.png',
    theme: {
      bg: 'linear-gradient(#c9f23db3, #c9f23db3), #FAF9F6',
      text: '#161619',
      textMuted: 'rgba(22, 22, 25, 0.78)',
      tabBg: 'linear-gradient(#c9f23db3, #c9f23db3), #FAF9F6',
      tabText: '#161619',
      previewBorder: 'rgba(22, 22, 25, 0.16)',
    },
  },
  {
    id: 'werk',
    tabLabelDesktop: '+ 02 · WERK',
    tabLabelCompact: '02 · WERK',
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
  },
  {
    id: 'lunne',
    tabLabelDesktop: '+ 03 · LUNNE',
    tabLabelCompact: '03 · LUNNE',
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
  },
  {
    id: 'scribe',
    tabLabelDesktop: '+ 04 · SCRIBE',
    tabLabelCompact: '04 · SCRIBE',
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
  },
]

export const DEFAULT_PROJECT_ID = PROJECTS[0].id
