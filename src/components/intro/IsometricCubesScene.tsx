import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  BoxGeometry,
  Clock,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  OrthographicCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three'
import {
  CLUSTER_CUBES,
  CUBE_PALETTES,
  EDGE_COLOR,
  GRID_SPACING,
  SATELLITES,
  type CubeTone,
  type SatelliteSpec,
} from './clusterLayout'
import { ClusterSvg } from './ClusterSvg'

interface IsometricCubesSceneProps {
  isCtaHovered: boolean
  isExiting: boolean
  reducedMotion: boolean
  wordRef: RefObject<HTMLElement | null>
}

type AxisKey = 'x' | 'y' | 'z'

interface CubeRecord {
  holder: Group
  grid: Vector3
  baseQuat: Quaternion
  radialDir: Vector3
  turnStartGrid: Vector3
  turnStartQuat: Quaternion
  breathWeight: number
  phase: number
  speed: number
  introDelay: number
  exitOrigin: Vector3
  exitDir: Vector3
  exitTangent: Vector3
  exitSpin: Vector3
  exitSpeed: number
  exitCameraBoost: number
}

interface SatelliteRecord {
  pivot: Group
  mesh: Mesh
  spec: SatelliteSpec
  baseRadius: number
  tumbleSpeed: Vector3
  introDelay: number
}

interface SliceTurn {
  axis: AxisKey
  axisVec: Vector3
  layer: number
  targetAngle: number
  elapsed: number
  duration: number
  cubes: CubeRecord[]
}

const CLUSTER_WORLD_HEIGHT = 5.4
const BREATH_AMPLITUDE = 0.06
const SATELLITE_SPREAD = 1.52
const SATELLITE_SPREAD_MOBILE = 1.3
const MOBILE_BREAKPOINT = 768
const EXIT_WINDUP_DURATION = 0.34

const AXIS_VECTORS: Record<AxisKey, Vector3> = {
  x: new Vector3(1, 0, 0),
  y: new Vector3(0, 1, 0),
  z: new Vector3(0, 0, 1),
}

const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2

const easeOutBack = (t: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

const roundHalf = (v: number) => Math.round(v * 2) / 2

export function IsometricCubesScene({
  isCtaHovered,
  isExiting,
  reducedMotion,
  wordRef,
}: IsometricCubesSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef({ isCtaHovered, isExiting })
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    optionsRef.current = { isCtaHovered, isExiting }
  }, [isCtaHovered, isExiting])

  useEffect(() => {
    if (webglFailed) {
      return
    }

    const container = containerRef.current
    if (!container) {
      return
    }

    const canvas = document.createElement('canvas')
    canvas.className = 'intro-canvas__webgl'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    let renderer: WebGLRenderer | null = null
    let animationFrame = 0
    let resizeObserver: ResizeObserver | null = null
    let removePointerListeners = () => undefined
    let disposed = false

    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 140)
    const root = new Group()
    const floatGroup = new Group()
    const spinGroup = new Group()

    const cameraUp = new Vector3()
    const cameraRight = new Vector3()
    const cameraForward = new Vector3()
    const tempVec = new Vector3()
    const tempRadial = new Vector3()
    const turnQuat = new Quaternion()
    const snapMatrix = new Matrix4()

    const geometries = new Set<BufferGeometry>()
    const materials = new Set<Material>()

    camera.position.set(12, 12, 12)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()

    // Чистый студийный свет: грани сочные, без грязных серых теней
    const hemiLight = new HemisphereLight(0xffffff, 0xd6d2ff, 1.15)
    const keyLight = new DirectionalLight(0xfffdf7, 1.35)
    keyLight.position.set(6, 15, 9)
    const rimLight = new DirectionalLight(0xe4ecff, 0.55)
    rimLight.position.set(-10, 2, -6)

    scene.add(hemiLight, keyLight, rimLight)
    floatGroup.add(spinGroup)
    root.add(floatGroup)
    scene.add(root)

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      if (!disposed) {
        setWebglFailed(true)
      }
    }

    const dispose = () => {
      if (disposed) {
        return
      }
      disposed = true
      cancelAnimationFrame(animationFrame)
      resizeObserver?.disconnect()
      resizeObserver = null
      removePointerListeners()
      canvas.removeEventListener('webglcontextlost', handleContextLost)

      scene.clear()
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      geometries.clear()
      materials.clear()

      if (renderer) {
        renderer.dispose()
        renderer = null
      }

      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
    }

    try {
      const gl = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
      renderer = gl
      gl.toneMapping = NoToneMapping
      gl.setClearColor(0x000000, 0)
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      canvas.addEventListener('webglcontextlost', handleContextLost)

      const boxGeometry = new BoxGeometry(0.94, 0.94, 0.94)
      const edgeGeometry = new EdgesGeometry(boxGeometry, 15)
      const edgeMaterial = new LineBasicMaterial({ color: EDGE_COLOR })
      geometries.add(boxGeometry)
      geometries.add(edgeGeometry)
      materials.add(edgeMaterial)

      const cubeMaterials = new Map<CubeTone, MeshStandardMaterial>()
      ;(Object.keys(CUBE_PALETTES) as CubeTone[]).forEach((tone) => {
        // Точный брендовый HEX без HSL-подкрутки: куб 1-в-1 совпадает
        // с цветными марками в секции «Обо мне».
        const brandColor = CUBE_PALETTES[tone].base
        const mat = new MeshStandardMaterial({
          color: brandColor,
          emissive: brandColor,
          emissiveIntensity: 0.18,
          roughness: 0.44,
          metalness: 0.04,
        })
        materials.add(mat)
        cubeMaterials.set(tone, mat)
      })

      const getMaterial = (tone: CubeTone) => {
        const mat = cubeMaterials.get(tone)
        if (!mat) {
          throw new Error(`Unknown cube tone: ${tone}`)
        }
        return mat
      }

      const computeRadialDir = (grid: Vector3, fallbackIndex: number) => {
        const dir = grid.clone()
        if (dir.lengthSq() < 0.001) {
          dir.set(
            Math.sin(fallbackIndex * 1.9),
            0.7,
            Math.cos(fallbackIndex * 2.3),
          )
        }
        return dir.normalize()
      }

      const centralCubes: CubeRecord[] = CLUSTER_CUBES.map((cube, index) => {
        const holder = new Group()
        const mesh = new Mesh(boxGeometry, getMaterial(cube.tone))
        mesh.add(new LineSegments(edgeGeometry, edgeMaterial))
        holder.add(mesh)
        spinGroup.add(holder)

        const grid = new Vector3(
          roundHalf(cube.x),
          roundHalf(cube.y),
          roundHalf(cube.z),
        )
        const baseQuat = new Quaternion()
        const radialDir = computeRadialDir(grid, index)

        holder.position.copy(grid).multiplyScalar(GRID_SPACING)
        if (!reducedMotion) {
          holder.scale.setScalar(0.001)
        }

        // Каскадная задержка появления снизу-слева к верху-справа
        const waveOrder = (grid.x + grid.y + grid.z + 3) / 6
        const introDelay = 0.06 + Math.max(0, waveOrder) * 0.34

        return {
          holder,
          grid,
          baseQuat,
          radialDir,
          turnStartGrid: grid.clone(),
          turnStartQuat: baseQuat.clone(),
          breathWeight: 1,
          phase: index * 1.37,
          speed: 0.95 + (index % 5) * 0.14,
          introDelay,
          exitOrigin: holder.position.clone(),
          exitDir: radialDir.clone(),
          exitTangent: new Vector3(-radialDir.z, 0.35, radialDir.x).normalize(),
          exitSpin: new Vector3(
            ((index % 3) - 1 || 1) * (2.2 + (index % 4) * 0.55),
            (index % 2 === 0 ? 1 : -1) * (2.5 + (index % 3) * 0.65),
            ((index % 5) - 2 || 1) * 1.6,
          ),
          exitSpeed: 0.8 + (index % 6) * 0.18,
          exitCameraBoost: index % 4 === 0 ? 1 : 0,
        }
      })

      const satellites: SatelliteRecord[] = SATELLITES.map((spec, index) => {
        const pivot = new Group()
        const mesh = new Mesh(boxGeometry, getMaterial(spec.tone))
        const baseRadius = spec.radius * SATELLITE_SPREAD
        const targetScale = spec.size * 1.12

        mesh.scale.setScalar(reducedMotion ? targetScale : 0.001)
        mesh.add(new LineSegments(edgeGeometry, edgeMaterial))
        mesh.position.set(baseRadius, spec.height * 1.25, 0)
        pivot.rotation.y = spec.angle
        pivot.add(mesh)
        floatGroup.add(pivot)

        return {
          pivot,
          mesh,
          spec,
          baseRadius,
          tumbleSpeed: new Vector3(
            0.5 + index * 0.18,
            0.72 - index * 0.12,
            0.34 + index * 0.15,
          ),
          introDelay: 0.32 + index * 0.1,
        }
      })

      const axes: AxisKey[] = ['x', 'y', 'z']
      let lastAxis: AxisKey | null = null
      let activeTurn: SliceTurn | null = null
      let timeUntilNextTurn = 1.05

      const getAvailableLayers = (axis: AxisKey) => {
        const set = new Set<number>()
        centralCubes.forEach((c) => set.add(roundHalf(c.grid[axis])))
        return Array.from(set)
      }

      const startSliceTurn = () => {
        const candidateAxes = axes.filter((a) => a !== lastAxis)
        const axis =
          candidateAxes[Math.floor(Math.random() * candidateAxes.length)]
        const layers = getAvailableLayers(axis)
        const layer = layers[Math.floor(Math.random() * layers.length)]
        const direction = Math.random() > 0.5 ? 1 : -1
        // Каждый ~4-й ход делаем эффектный разворот на 180°
        const isDouble = Math.random() < 0.24
        const quarterTurns = isDouble ? 2 : 1

        const affected = centralCubes.filter(
          (c) => roundHalf(c.grid[axis]) === layer,
        )
        if (affected.length === 0) {
          return
        }

        lastAxis = axis
        affected.forEach((cube) => {
          cube.turnStartGrid.copy(cube.grid)
          cube.turnStartQuat.copy(cube.baseQuat)
        })

        activeTurn = {
          axis,
          axisVec: AXIS_VECTORS[axis],
          layer,
          targetAngle: direction * (Math.PI / 2) * quarterTurns,
          elapsed: 0,
          duration: isDouble ? 1.45 : 1.15,
          cubes: affected,
        }
      }

      const commitSliceTurn = () => {
        if (!activeTurn) {
          return
        }

        turnQuat.setFromAxisAngle(activeTurn.axisVec, activeTurn.targetAngle)

        activeTurn.cubes.forEach((cube, i) => {
          cube.grid.copy(cube.turnStartGrid).applyQuaternion(turnQuat)
          cube.grid.set(
            roundHalf(cube.grid.x),
            roundHalf(cube.grid.y),
            roundHalf(cube.grid.z),
          )

          cube.baseQuat.copy(turnQuat).multiply(cube.turnStartQuat)
          snapMatrix.makeRotationFromQuaternion(cube.baseQuat)
          const e = snapMatrix.elements
          e[0] = Math.round(e[0])
          e[1] = Math.round(e[1])
          e[2] = Math.round(e[2])
          e[4] = Math.round(e[4])
          e[5] = Math.round(e[5])
          e[6] = Math.round(e[6])
          e[8] = Math.round(e[8])
          e[9] = Math.round(e[9])
          e[10] = Math.round(e[10])
          cube.baseQuat.setFromRotationMatrix(snapMatrix).normalize()

          cube.radialDir.copy(computeRadialDir(cube.grid, i))
          // Обновляем точное финальное положение на этом же кадре без рывка
          cube.holder.position.copy(cube.grid).multiplyScalar(GRID_SPACING)
          cube.holder.quaternion.copy(cube.baseQuat)
        })

        activeTurn = null
        timeUntilNextTurn = 1.2 + Math.random() * 0.65
      }

      let hoverScale = 1
      let satelliteSpeedMult = 1
      let satelliteOrbitPull = 1
      let spinAngleY = 0.25
      let spinVelocityY = 0
      let tiltX = 0
      let tiltY = 0
      let pointerX = 0
      let pointerY = 0
      let lastPointerX = 0
      let hasPointer = false

      let exitInitialized = false
      let exitElapsed = 0

      const updateCamera = () => {
        const width = container.clientWidth
        const height = container.clientHeight
        if (width === 0 || height === 0) {
          return
        }

        const wordElement = wordRef.current
        const wordHeight = wordElement?.offsetHeight ?? 0
        const isMobile = width < MOBILE_BREAKPOINT
        // На мобилке куб ощутимо крупнее слова DOWN, чтобы читался как
        // главный объект экрана, а не как мелкая деталь.
        const wordScale = isMobile ? 1.22 : 0.98
        const targetHeight = Math.max(52, wordHeight * wordScale)
        const frustumHeight = (height * CLUSTER_WORLD_HEIGHT) / targetHeight
        const aspect = width / height

        camera.left = (-frustumHeight * aspect) / 2
        camera.right = (frustumHeight * aspect) / 2
        camera.top = frustumHeight / 2
        camera.bottom = -frustumHeight / 2
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()

        const satelliteSpread = isMobile
          ? SATELLITE_SPREAD_MOBILE
          : SATELLITE_SPREAD
        satellites.forEach((sat) => {
          sat.baseRadius = sat.spec.radius * satelliteSpread
        })

        cameraUp.set(0, 1, 0).applyQuaternion(camera.quaternion)
        cameraRight.set(1, 0, 0).applyQuaternion(camera.quaternion)
        camera.getWorldDirection(cameraForward)

        let offsetX = 0
        let offsetY = 0
        if (wordElement) {
          const containerRect = container.getBoundingClientRect()
          const wordRect = wordElement.getBoundingClientRect()
          offsetX =
            wordRect.left +
            wordRect.width / 2 -
            (containerRect.left + width / 2)
          offsetY =
            wordRect.top +
            wordRect.height / 2 -
            (containerRect.top + height / 2)
        }

        const worldPerPixel = frustumHeight / height
        root.position
          .copy(cameraRight)
          .multiplyScalar(offsetX * worldPerPixel)
          .addScaledVector(cameraUp, -offsetY * worldPerPixel)

        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        gl.setSize(width, height, false)
      }

      const handlePointerMove = (event: PointerEvent) => {
        const nx = (event.clientX / window.innerWidth) * 2 - 1
        const ny = (event.clientY / window.innerHeight) * 2 - 1

        if (hasPointer) {
          const dx = nx - lastPointerX
          // Легкий физический импульс вращения от скорости курсора
          spinVelocityY = MathUtils.clamp(spinVelocityY + dx * 1.9, -2.4, 2.4)
        }

        pointerX = nx
        pointerY = ny
        lastPointerX = nx
        hasPointer = true
      }

      const resetPointer = () => {
        pointerX = 0
        pointerY = 0
        hasPointer = false
      }

      const pointerQuery = window.matchMedia('(pointer: fine)')
      if (!reducedMotion && pointerQuery.matches) {
        window.addEventListener('pointermove', handlePointerMove, {
          passive: true,
        })
        window.addEventListener('blur', resetPointer)
        document.addEventListener('mouseleave', resetPointer)

        removePointerListeners = () => {
          window.removeEventListener('pointermove', handlePointerMove)
          window.removeEventListener('blur', resetPointer)
          document.removeEventListener('mouseleave', resetPointer)
        }
      }

      const renderStaticFrame = () => {
        spinGroup.rotation.set(0.08, 0.35, 0)
        gl.render(scene, camera)
      }

      const clock = new Clock()
      let elapsed = 0

      const animate = () => {
        if (disposed) {
          return
        }

        const delta = Math.min(clock.getDelta(), 0.05)
        elapsed += delta
        const options = optionsRef.current

        if (options.isExiting) {
          if (!exitInitialized) {
            exitInitialized = true
            activeTurn = null

            centralCubes.forEach((cube, index) => {
              cube.exitOrigin.copy(cube.holder.position)
              const dir = cube.holder.position.clone()
              if (dir.lengthSq() < 0.01) {
                dir.set(
                  Math.sin(index * 2.1),
                  0.65,
                  Math.cos(index * 1.7),
                )
              }
              dir.normalize()
              cube.exitDir.copy(dir)
              cube.exitTangent
                .set(-dir.z, 0.45, dir.x)
                .normalize()
            })
          }

          exitElapsed += delta
          spinAngleY += delta * (0.65 + exitElapsed * 2.1)
          spinGroup.rotation.y = spinAngleY

          if (exitElapsed <= EXIT_WINDUP_DURATION) {
            // Фаза 1: магнитный замах и сжатие
            const t = exitElapsed / EXIT_WINDUP_DURATION
            const charge = easeOutCubic(t)
            spinGroup.scale.setScalar(1 - 0.16 * charge)

            centralCubes.forEach((cube) => {
              cube.holder.position
                .copy(cube.exitOrigin)
                .multiplyScalar(1 - 0.07 * charge)
              cube.holder.scale.setScalar(1)
            })

            satellites.forEach((sat) => {
              sat.pivot.rotation.y += delta * sat.spec.speed * (2 + t * 4)
              sat.mesh.position.set(
                sat.baseRadius * (1 - 0.22 * charge),
                sat.spec.height * 1.25,
                0,
              )
            })
          } else {
            // Фаза 2: 3D-спиральный взрыв (часть кубов пролетает к камере)
            const u = exitElapsed - EXIT_WINDUP_DURATION
            const radialDist = u * u * 17.5 + u * 2.6
            const swirlDist = Math.sin(Math.min(u * 2.2, Math.PI)) * 1.65
            spinGroup.scale.setScalar(0.84)

            centralCubes.forEach((cube) => {
              cube.holder.position
                .copy(cube.exitOrigin)
                .addScaledVector(cube.exitDir, radialDist * cube.exitSpeed)
                .addScaledVector(cube.exitTangent, swirlDist * cube.exitSpeed)

              if (cube.exitCameraBoost) {
                cube.holder.position.addScaledVector(
                  cameraForward,
                  -u * u * 10,
                )
              }

              cube.holder.rotation.x += cube.exitSpin.x * delta * (1 + u * 2.8)
              cube.holder.rotation.y += cube.exitSpin.y * delta * (1 + u * 2.8)
              cube.holder.rotation.z += cube.exitSpin.z * delta * (1 + u * 2.8)

              const popBoost = cube.exitCameraBoost
                ? 1 + Math.sin(Math.min(u * 2.6, Math.PI)) * 0.42
                : 1
              const fadeScale = Math.max(
                0.001,
                (1 - Math.max(0, u - 0.32) * 1.25) * popBoost,
              )
              cube.holder.scale.setScalar(fadeScale)
            })

            satellites.forEach((sat) => {
              sat.pivot.rotation.y += delta * sat.spec.speed * 5.8
              const fly = u * u * 30 + u * 5
              sat.mesh.position.set(
                sat.baseRadius * 0.78 + fly,
                sat.spec.height * 1.25 +
                  (sat.spec.height >= 0 ? 1 : -1) * fly * 0.35,
                0,
              )
              sat.mesh.rotation.x += sat.tumbleSpeed.x * delta * 6
              sat.mesh.rotation.y += sat.tumbleSpeed.y * delta * 6
              const satFade = Math.max(0.001, 1 - Math.max(0, u - 0.25) * 1.4)
              sat.mesh.scale.setScalar(sat.spec.size * 1.12 * satFade)
            })
          }

          gl.render(scene, camera)
          animationFrame = requestAnimationFrame(animate)
          return
        }

        // --- Живое состояние (idle + intro + hover) ---
        const introTwist =
          elapsed < 1.25 ? (1 - easeOutCubic(elapsed / 1.25)) * -0.75 : 0

        const lerpRate = 1 - Math.exp(-delta * 6)
        const slowLerp = 1 - Math.exp(-delta * 4.2)

        hoverScale = MathUtils.lerp(
          hoverScale,
          options.isCtaHovered ? 0.93 : 1,
          lerpRate,
        )
        satelliteSpeedMult = MathUtils.lerp(
          satelliteSpeedMult,
          options.isCtaHovered ? 2.6 : 1,
          slowLerp,
        )
        satelliteOrbitPull = MathUtils.lerp(
          satelliteOrbitPull,
          options.isCtaHovered ? 0.84 : 1,
          slowLerp,
        )

        // Затухание импульса вращения от мыши
        spinVelocityY *= Math.exp(-delta * 3.4)

        // Тяжелый инерционный наклон к курсору
        tiltX = MathUtils.lerp(tiltX, -pointerY * 0.44, slowLerp)
        tiltY = MathUtils.lerp(tiltY, pointerX * 0.44, slowLerp)

        floatGroup.rotation.x = tiltX
        floatGroup.rotation.y = tiltY
        floatGroup.position.y = Math.sin(elapsed * 1.05) * 0.16

        spinAngleY +=
          delta * (options.isCtaHovered ? 0.62 : 0.26) + spinVelocityY * delta
        spinGroup.rotation.y = spinAngleY + introTwist
        spinGroup.rotation.x = Math.sin(elapsed * 0.58) * 0.13
        spinGroup.scale.setScalar(hoverScale)

        // Логика ходов кубика Рубика (без рывков!)
        if (activeTurn) {
          activeTurn.elapsed += delta
          const rawT = Math.min(activeTurn.elapsed / activeTurn.duration, 1)

          if (rawT >= 1) {
            commitSliceTurn()
          }
        } else if (!options.isCtaHovered && elapsed > 0.9) {
          timeUntilNextTurn -= delta
          if (timeUntilNextTurn <= 0) {
            startSliceTurn()
          }
        }

        const activeSet = activeTurn ? new Set(activeTurn.cubes) : null
        let activeTurnAngle = 0
        let activeTurnArc = 0

        if (activeTurn) {
          const rawT = Math.min(activeTurn.elapsed / activeTurn.duration, 1)
          activeTurnAngle = activeTurn.targetAngle * easeInOutQuint(rawT)
          // Механический вылет слоя на пике поворота (0 в начале -> пик в центре -> 0 в конце)
          activeTurnArc = Math.sin(Math.PI * rawT)
          turnQuat.setFromAxisAngle(activeTurn.axisVec, activeTurnAngle)
        }

        const breathLerp = 1 - Math.exp(-delta * 7)

        centralCubes.forEach((cube) => {
          // Упругий каскадный вход каждого кубика при загрузке страницы
          const introT = MathUtils.clamp((elapsed - cube.introDelay) / 0.65, 0, 1)
          const introScale = introT < 1 ? Math.max(0.001, easeOutBack(introT)) : 1
          cube.holder.scale.setScalar(introScale)

          const isTurning = activeSet !== null && activeSet.has(cube)
          const targetBreath = isTurning || options.isCtaHovered ? 0 : 1
          cube.breathWeight = MathUtils.lerp(
            cube.breathWeight,
            targetBreath,
            breathLerp,
          )

          const wave =
            Math.sin(elapsed * cube.speed + cube.phase) *
            BREATH_AMPLITUDE *
            cube.breathWeight

          if (isTurning && activeTurn) {
            // Точный поворот вокруг оси слоя в локальном пространстве spinGroup
            tempVec
              .copy(cube.turnStartGrid)
              .multiplyScalar(GRID_SPACING)
              .applyQuaternion(turnQuat)

            // Крайние слои мягко выдвигаются вдоль оси, средний слой слегка расширяется веером
            if (Math.abs(activeTurn.layer) > 0.05) {
              const sign = activeTurn.layer > 0 ? 1 : -1
              tempVec.addScaledVector(
                activeTurn.axisVec,
                sign * activeTurnArc * 0.24,
              )
            } else {
              tempRadial.copy(tempVec)
              tempRadial[activeTurn.axis] = 0
              if (tempRadial.lengthSq() > 0.001) {
                tempRadial.normalize()
                tempVec.addScaledVector(tempRadial, activeTurnArc * 0.2)
              }
            }

            if (Math.abs(wave) > 0.0001) {
              tempVec.addScaledVector(cube.radialDir, wave)
            }

            cube.holder.position.copy(tempVec)
            cube.holder.quaternion.copy(turnQuat).multiply(cube.turnStartQuat)
          } else {
            tempVec.copy(cube.grid).multiplyScalar(GRID_SPACING)
            if (Math.abs(wave) > 0.0001) {
              tempVec.addScaledVector(cube.radialDir, wave)
            }
            cube.holder.position.copy(tempVec)
            cube.holder.quaternion.copy(cube.baseQuat)
          }
        })

        // Орбитальные спутники с параллаксом от курсора
        satellites.forEach((sat, idx) => {
          const satIntroT = MathUtils.clamp(
            (elapsed - sat.introDelay) / 0.6,
            0,
            1,
          )
          const satPop = satIntroT < 1 ? Math.max(0.001, easeOutBack(satIntroT)) : 1
          sat.mesh.scale.setScalar(sat.spec.size * 1.12 * satPop)

          sat.pivot.rotation.y +=
            delta * sat.spec.speed * satelliteSpeedMult +
            spinVelocityY * delta * 0.55

          const parallaxOffset = (idx % 2 === 0 ? 1 : -1) * pointerX * 0.25
          sat.mesh.position.set(
            sat.baseRadius * satelliteOrbitPull + parallaxOffset,
            sat.spec.height * 1.25 +
              Math.sin(elapsed * 1.15 + sat.spec.phase) * 0.24 -
              pointerY * 0.22,
            0,
          )
          sat.mesh.rotation.x += sat.tumbleSpeed.x * delta * satelliteSpeedMult
          sat.mesh.rotation.y += sat.tumbleSpeed.y * delta * satelliteSpeedMult
          sat.mesh.rotation.z += sat.tumbleSpeed.z * delta * satelliteSpeedMult
        })

        gl.render(scene, camera)
        animationFrame = requestAnimationFrame(animate)
      }

      updateCamera()
      resizeObserver = new ResizeObserver(() => {
        updateCamera()
        if (reducedMotion) {
          renderStaticFrame()
        }
      })
      resizeObserver.observe(container)

      if (reducedMotion) {
        renderStaticFrame()
      } else {
        gl.render(scene, camera)
        animationFrame = requestAnimationFrame(animate)
      }

      return dispose
    } catch (error) {
      console.error('Unable to initialise the WebGL intro scene.', error)
      dispose()
      setWebglFailed(true)
      return
    }
  }, [reducedMotion, webglFailed, wordRef])

  return (
    <div className="intro-canvas" ref={containerRef} aria-hidden="true">
      {webglFailed ? (
        <div className="intro-cluster-fallback">
          <ClusterSvg />
        </div>
      ) : null}
    </div>
  )
}

export default IsometricCubesScene