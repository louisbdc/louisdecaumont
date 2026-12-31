import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { quadToMatrix3d, type Point } from "@/lib/homography"

const FOV = 30
const SCREEN_COLOR = "#F5F5F4" // identique au fond de .clair dans globals.css
const BACKDROP = 0x050505
const LIGHT_START = 2.1 // angle où l'appareil au repos accroche la lumière
const LID_OPEN_AT = 0.5

type Range = readonly [from: number, to: number]

/** Mise en scène de chaque appareil ; les intervalles sont des parts du défilement. */
const DEVICES = {
  mac: {
    screen: "Ecran",
    strip: 0.034, // haut de la dalle laissé à l'encoche
    cornerShare: 0,
    azimuth: 152, // degrés : de dos, logo visible
    elevation: 0.5,
    start: [0, 0.1, 0],
    open: [0, 0.72, 0],
    framing: { width: 4.7, height: 4.7 },
    light: [0.3, 0.46],
    zoom: [0.56, 1],
    floor: -0.02,
    reflections: 0.8,
    beams: 1,
  },
  phone: {
    screen: "EcranTelephone",
    strip: 0.074,
    cornerShare: 0.165, // rayon des coins / largeur de la dalle
    azimuth: 205,
    elevation: 0.12,
    start: [0, -0.08, 0],
    open: [0, 0, 0],
    framing: { width: 1.05, height: 2.2 },
    light: [0.26, 0.42],
    zoom: [0.44, 1],
    floor: -0.86,
    reflections: 1.1,
    beams: 0.08,
  },
} as const satisfies Record<string, {
  screen: string
  strip: number
  cornerShare: number
  azimuth: number
  elevation: number
  start: readonly [number, number, number]
  open: readonly [number, number, number]
  framing: { width: number; height: number }
  light: Range
  zoom: Range
  floor: number
  reflections: number
  beams: number
}>

export type Device = keyof typeof DEVICES

export type DeviceFrame = {
  /** matrix3d à poser sur le hero, ou null tant que la dalle est éteinte ou de dos. */
  readonly transform: string | null
  readonly opacity: number
  readonly radius: number
}

const HIDDEN: DeviceFrame = { transform: null, opacity: 0, radius: 0 }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (from: number, to: number, v: number) => THREE.MathUtils.smootherstep(v, from, to)

export const loadModel = (url: string) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
export const loadDevices = () => loadModel("/3d/appareils.glb")

export function disposeMeshes(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry.dispose()
    for (const m of [o.material].flat()) m.dispose()
  })
}

/** Studio noir : quelques bandes lumineuses, que l'aluminium reflète. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x010101)
  const strip = (w: number, h: number, angle: number, y: number, color: number, power: number) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    mesh.position.set(Math.sin(angle) * 6, y, Math.cos(angle) * 6)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  strip(1.6, 7, 0.5, 3, 0xfffbf6, 11)
  strip(0.8, 7, 2.5, 2, 0xeaf1ff, 7)
  strip(1.1, 6, 4.3, 3.5, 0xffffff, 6)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.03)
  pmrem.dispose()
  disposeMeshes(room)
  return target
}

/** Coins de la dalle (haut gauche, haut droit, bas droit, bas gauche) dans le repère de l'objet. */
function screenCorners(screen: THREE.Mesh, topAtFront: boolean) {
  screen.geometry.computeBoundingBox()
  const box = screen.geometry.boundingBox
  if (!box) throw new Error("Dalle vide")
  const y = (box.min.y + box.max.y) / 2
  const [top, bottom] = topAtFront ? [box.max.z, box.min.z] : [box.min.z, box.max.z]
  return [[box.min.x, top], [box.max.x, top], [box.max.x, bottom], [box.min.x, bottom]].map(
    ([x, z]) => new THREE.Vector3(x, y, z),
  )
}

/** Dresse le téléphone face à +Z, centré sur l'origine. */
export function standUp(phone: THREE.Object3D) {
  const pivot = new THREE.Group()
  pivot.add(phone)
  pivot.rotation.x = Math.PI / 2
  pivot.position.sub(new THREE.Box3().setFromObject(pivot).getCenter(new THREE.Vector3()))
  return pivot
}

export async function createDeviceScene(canvas: HTMLCanvasElement, device: Device) {
  const config = DEVICES[device]
  const gltf = await loadDevices()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  renderer.debug.checkShaderErrors = false // la vérification bloque la page
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.setClearColor(BACKDROP)

  const scene = new THREE.Scene()
  const studio = createStudio(renderer)
  scene.environment = studio.texture
  scene.environmentIntensity = config.reflections
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 80)

  const phone = gltf.scene.getObjectByName("Telephone")
  phone?.removeFromParent()
  if (!phone) throw new Error("Modèle du téléphone absent")
  const model = device === "mac" ? gltf.scene : standUp(phone)
  model.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true
  })
  scene.add(model)

  const screen = model.getObjectByName(config.screen)
  const clip = gltf.animations[0]
  if (!(screen instanceof THREE.Mesh) || !clip) throw new Error("Modèle 3D incomplet")
  const glow = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false })
  screen.material = glow
  screen.castShadow = false
  const screenOn = new THREE.Color(SCREEN_COLOR)
  // Capot fermé, le haut de la dalle est du côté du pavé tactile.
  const corners = screenCorners(screen, device === "mac")
  const mixer = new THREE.AnimationMixer(model)
  const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  if (device === "mac") action.play()

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshLambertMaterial({ color: 0x383838 }), // mat, donc insensible aux reflets du studio
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = config.floor
  floor.receiveShadow = true
  scene.add(floor)

  // Deux faisceaux qui tournent autour de l'appareil ; tout le reste demeure noir.
  const beam = (color: number, power: number) => {
    const light = new THREE.SpotLight(color, power * config.beams, 0, 0.36, 1)
    light.target.position.set(0, 0.2, 0)
    scene.add(light, light.target)
    return light
  }
  const warm = beam(0xfffaf2, 170)
  warm.castShadow = true
  warm.shadow.mapSize.set(1024, 1024)
  warm.shadow.radius = 6
  warm.shadow.bias = -0.0004
  const cool = beam(0xe8efff, 60)

  const lidAt = (t: number) => {
    // 0.999 : au bout exact, l'action se termine et ne se rembobine plus.
    mixer.setTime(clip.duration * Math.min(t, 0.999))
    model.updateMatrixWorld(true)
  }

  // Zone de la dalle au format de la fenêtre : c'est là que vit le site.
  let zone: THREE.Vector3[] = []
  let width = 1
  let height = 1
  const zoneCenter = new THREE.Vector3()
  let endElevation = 0
  let endDistance = 1
  let farDistance = 1

  const resize = (w: number, h: number) => {
    width = w
    height = h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()

    lidAt(1)
    const [tl, tr, br, bl] = corners.map((c) => screen.localToWorld(c.clone()))
    const fullW = tl.distanceTo(tr)
    const fullH = tl.distanceTo(bl)
    const usable = 1 - config.strip
    const zoneW = Math.min(fullW, fullH * usable * camera.aspect)
    const zoneH = zoneW / camera.aspect
    const u = zoneW / fullW / 2
    const v = zoneH / fullH / 2
    const middle = config.strip + usable / 2
    const at = (x: number, y: number) =>
      corners[0].clone().lerp(corners[1], x).lerp(corners[3].clone().lerp(corners[2], x), y)
    zone = [at(0.5 - u, middle - v), at(0.5 + u, middle - v), at(0.5 + u, middle + v), at(0.5 - u, middle + v)]
    screen.localToWorld(zoneCenter.copy(at(0.5, middle)))
    const normal = br.clone().sub(bl).cross(tl.clone().sub(bl)).normalize()
    endElevation = Math.asin(normal.y)
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    endDistance = zoneH / 2 / half
    farDistance = Math.max(config.framing.height, config.framing.width / camera.aspect) / 2 / half
    scene.fog = new THREE.Fog(BACKDROP, farDistance, farDistance + 5) // le sol se perd dans le noir
  }

  const target = new THREE.Vector3()
  const start = new THREE.Vector3(...config.start)
  const open = new THREE.Vector3(...config.open)
  const [zoomFrom, zoomTo] = config.zoom
  const point = new THREE.Vector3()

  /** progress : 0 = appareil vu de dos, 1 = le site remplit la fenêtre. */
  const render = (progress: number, seconds: number): DeviceFrame => {
    lidAt(clamp01(progress / LID_OPEN_AT))
    const zoom = ease(zoomFrom, zoomTo, progress)
    const drift = Math.sin(seconds * 0.35) * 0.06 * (1 - ease(0.3, zoomFrom, progress))
    const azimuth = THREE.MathUtils.degToRad(config.azimuth) * (1 - ease(0, zoomFrom + 0.04, progress)) + drift
    const elevation = THREE.MathUtils.lerp(config.elevation, endElevation, ease(0.15, 0.75, progress))
    const distance = farDistance * (endDistance / farDistance) ** zoom
    target.copy(start).lerp(open, ease(0.05, 0.5, progress)).lerp(zoneCenter, ease(zoomFrom, 0.85, progress))
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    ).multiplyScalar(distance).add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld(true)

    // Les lumières font le tour du Mac ; pour le téléphone, plat, elles balancent autour du bon reflet.
    const sweep = device === "mac" ? seconds * 0.35 : Math.sin(seconds * 0.6) * 0.45
    const turn = LIGHT_START + sweep + progress * 4
    scene.environmentRotation.y = turn
    warm.position.set(Math.sin(turn + 0.5) * 6, 4.6, Math.cos(turn + 0.5) * 6)
    cool.position.set(Math.sin(turn + 3.4) * 6, 3, Math.cos(turn + 3.4) * 6)

    const power = ease(config.light[0], config.light[1], progress)
    glow.color.copy(screenOn).multiplyScalar(power)
    renderer.render(scene, camera)

    if (power === 0) return HIDDEN
    const quad = zone.map((corner): Point => {
      screen.localToWorld(point.copy(corner)).project(camera)
      return [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height]
    }) as [Point, Point, Point, Point]
    const [a, b, , d] = quad
    const facing = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 1
    if (!facing) return HIDDEN
    return { transform: `matrix3d(${quadToMatrix3d(width, height, quad).join(",")})`, opacity: power, radius: config.cornerShare * width * (1 - ease(0.75, 1, progress)) }
  }

  const dispose = () => {
    disposeMeshes(scene)
    warm.dispose()
    cool.dispose()
    studio.dispose()
    renderer.dispose()
  }

  await renderer.compileAsync(scene, camera) // hors du fil principal, avant la première image
  return { resize, render, dispose }
}
