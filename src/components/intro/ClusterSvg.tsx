import {
  CUBE_PALETTES,
  CLUSTER_CUBES,
  EDGE_COLOR,
  GRID_SPACING,
  SATELLITES,
  type CubeSpec,
  type CubeTone,
} from './clusterLayout'

const VIEWBOX = 400
const CENTER = VIEWBOX / 2
const SCALE = 38
const COS_30 = Math.cos(Math.PI / 6)
const SIN_30 = 0.5

interface Point {
  x: number
  y: number
}

interface CubeRenderSpec {
  x: number
  y: number
  z: number
  size: number
  tone: CubeTone
}

function project(x: number, y: number, z: number): Point {
  return {
    x: CENTER + (x - z) * COS_30 * SCALE,
    y: CENTER + ((x + z) * SIN_30 - y) * SCALE,
  }
}

function toPoints(points: Point[]): string {
  return points.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ')
}

function cubeFaces(cube: CubeRenderSpec) {
  const half = cube.size / 2
  const { x, y, z } = cube

  const top = [
    project(x - half, y + half, z - half),
    project(x + half, y + half, z - half),
    project(x + half, y + half, z + half),
    project(x - half, y + half, z + half),
  ]

  const front = [
    project(x - half, y - half, z + half),
    project(x + half, y - half, z + half),
    project(x + half, y + half, z + half),
    project(x - half, y + half, z + half),
  ]

  const right = [
    project(x + half, y - half, z - half),
    project(x + half, y - half, z + half),
    project(x + half, y + half, z + half),
    project(x + half, y + half, z - half),
  ]

  const palette = CUBE_PALETTES[cube.tone]

  return [
    { points: toPoints(right), fill: palette.shadow },
    { points: toPoints(front), fill: palette.base },
    { points: toPoints(top), fill: palette.light },
  ]
}

function centralCubes(): CubeRenderSpec[] {
  return CLUSTER_CUBES.map((cube: CubeSpec) => ({
    x: cube.x * GRID_SPACING,
    y: cube.y * GRID_SPACING,
    z: cube.z * GRID_SPACING,
    size: 1,
    tone: cube.tone,
  }))
}

function satelliteCubes(): CubeRenderSpec[] {
  return SATELLITES.map((satellite) => ({
    x: Math.cos(satellite.angle) * satellite.radius,
    y: satellite.height,
    z: Math.sin(satellite.angle) * satellite.radius,
    size: satellite.size,
    tone: satellite.tone,
  }))
}

const CUBES = [...centralCubes(), ...satelliteCubes()].sort(
  (a, b) => a.x + a.y + a.z - (b.x + b.y + b.z),
)

/**
 * Static, dependency-free fallback for machines without WebGL. It reuses the
 * exact same cube layout and palette as the Three.js scene.
 */
export function ClusterSvg() {
  return (
    <svg
      className="cluster-svg"
      viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
      role="presentation"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
    >
      {CUBES.map((cube, cubeIndex) => (
        <g key={`${cube.x}-${cube.y}-${cube.z}-${cubeIndex}`}>
          {cubeFaces(cube).map((face, faceIndex) => (
            <polygon
              key={faceIndex}
              points={face.points}
              fill={face.fill}
              stroke={EDGE_COLOR}
              strokeWidth="1.1"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

export default ClusterSvg
