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
  /** Mobile tab offset; both tabs must stay visible inside ~350px. */
  tabOffsetMobile: string
}

/**
 * Add a project by appending another object: the stack, shuffle animation and
 * responsive tab offsets are all driven from this array.
 */
export const PROJECTS: Project[] = [
  {
    id: 'scribe',
    tabLabel: '+ PROJECT 01 · SCRIBE',
    tabLabelCompact: '01 · SCRIBE',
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
    tabOffsetDesktop: '0px',
    tabOffsetMobile: '0px',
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
    tabOffsetDesktop: '218px',
    tabOffsetMobile: 'calc(100% - 154px)',
  },
]

export const DEFAULT_PROJECT_ID = PROJECTS[0].id
