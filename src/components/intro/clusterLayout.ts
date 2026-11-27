export type CubeTone = 'yellow' | 'emerald' | 'pink' | 'blue' | 'graphite'

export interface CubeSpec {
  x: number
  y: number
  z: number
  tone: CubeTone
}

export interface SatelliteSpec {
  tone: CubeTone
  radius: number
  height: number
  angle: number
  speed: number
  phase: number
  size: number
}

export interface CubePalette {
  light: string
  base: string
  shadow: string
}

/**
 * Brand palette shared with the "About me" postage labels. `base` is the exact
 * site HEX; the light/shadow stops only exist for the flat SVG fallback.
 */
export const CUBE_PALETTES: Record<CubeTone, CubePalette> = {
  yellow: {
    light: '#F8D975',
    base: '#F5C947',
    shadow: '#D9AC2D',
  },
  emerald: {
    light: '#55CC96',
    base: '#26B877',
    shadow: '#19945C',
  },
  pink: {
    light: '#F77CA3',
    base: '#F25587',
    shadow: '#CC3B6B',
  },
  blue: {
    light: '#758EF9',
    base: '#4A6CF7',
    shadow: '#3452CC',
  },
  graphite: {
    light: '#2B2C33',
    base: '#1B1C22',
    shadow: '#101116',
  },
}

export const EDGE_COLOR = '#0E0E0E'
export const GRID_SPACING = 1.04

const EMPTY_CELLS = new Set([
  '1,1,1',
  '-1,-1,-1',
  '1,-1,-1',
  '-1,1,1',
  '0,1,1',
  '1,1,0',
  '-1,-1,1',
])

const GRAPHITE_CELLS = new Set(['-1,1,-1', '0,-1,0', '1,0,1'])

const BRAND_TONES: CubeTone[] = ['yellow', 'emerald', 'pink', 'blue']

function buildCluster(): CubeSpec[] {
  const cubes: CubeSpec[] = []
  let brandIndex = 0

  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        const key = `${x},${y},${z}`

        if (EMPTY_CELLS.has(key)) {
          continue
        }

        const tone = GRAPHITE_CELLS.has(key)
          ? 'graphite'
          : BRAND_TONES[brandIndex++ % BRAND_TONES.length]

        cubes.push({ x, y, z, tone })
      }
    }
  }

  return cubes
}

/** A 3 x 3 x 3 grid with seven cells removed for a lighter silhouette. */
export const CLUSTER_CUBES = buildCluster()

export const SATELLITES: SatelliteSpec[] = [
  {
    tone: 'yellow',
    radius: 2.9,
    height: -1.5,
    angle: 2.58,
    speed: 0.32,
    phase: 0.4,
    size: 0.65,
  },
  {
    tone: 'emerald',
    radius: 2.75,
    height: 1.8,
    angle: -0.25,
    speed: -0.24,
    phase: 1.9,
    size: 0.65,
  },
  {
    tone: 'pink',
    radius: 3,
    height: -1.4,
    angle: -1.2,
    speed: 0.27,
    phase: 3.1,
    size: 0.65,
  },
  {
    tone: 'blue',
    radius: 2.85,
    height: 1.55,
    angle: 1.22,
    speed: -0.3,
    phase: 2.4,
    size: 0.65,
  },
]
