import * as THREE from "three"
import { castShadows, createRigMaterials } from "@/lib/agent-rig"
import { createStudio, disposeMeshes } from "@/lib/device-scene"
import { vignettes, type VignetteName, type VignetteScene } from "@/lib/vignette-scenes"

const FOV = 24
const FOLLOW = 7 // rattrapage du défilement et de la souris, par seconde
const DONE = 99

interface Item {
  readonly canvas: HTMLCanvasElement
  readonly context: CanvasRenderingContext2D
  readonly vignette: VignetteScene
  readonly scene: THREE.Scene
  visible: boolean
  /** Effets compilés : l'objet peut être dessiné sans bloquer la page. */
  ready: boolean
  progress: number | null
  actedAt: number | null
  pointer: { x: number; y: number }
}

/** Rend la main au navigateur entre deux étapes lourdes. */
export const pause = () => new Promise<void>((resolve) => setTimeout(resolve))

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Un seul moteur 3D pour tous les petits objets de la page : chaque image est recopiée dans son canvas. */
function createStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
  renderer.debug.checkShaderErrors = false // la vérification bloque la page
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.setClearColor(0x050505)
  renderer.setScissorTest(true)
  renderer.shadowMap.enabled = true
  const studio = createStudio(renderer)
  const materials = createRigMaterials(studio.texture)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  const still = window.matchMedia("(prefers-reduced-motion: reduce)")
  const items = new Map<HTMLCanvasElement, Item>()
  const mouse = { x: 0, y: 0, known: false }
  const buffer = { width: 0, height: 0 }
  let frame = 0
  let last = 0

  const draw = (item: Item, delta: number, now: number) => {
    const { canvas, context, vignette } = item
    const bounds = canvas.getBoundingClientRect()
    if (bounds.width === 0) return
    const ratio = Math.min(window.devicePixelRatio, 2)
    const width = Math.round(bounds.width * ratio)
    const height = Math.round(bounds.height * ratio)
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
    if (width > buffer.width || height > buffer.height) {
      Object.assign(buffer, { width: Math.max(width, buffer.width), height: Math.max(height, buffer.height) })
      renderer.setSize(buffer.width, buffer.height, false)
    }

    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    // Sur une même rangée, les objets démarrent l'un après l'autre.
    const reached = clamp((window.innerHeight * 0.98 - centerY) / (window.innerHeight * 0.5) - (centerX / window.innerWidth) * 0.25, 0, 1)
    const follow = item.progress === null ? 1 : 1 - Math.exp(-FOLLOW * delta)
    item.progress = still.matches ? 1 : (item.progress ?? 0) + (reached - (item.progress ?? 0)) * follow
    const goal = mouse.known && !still.matches
      ? { x: clamp((mouse.x - centerX) / (window.innerWidth / 2), -1, 1), y: clamp((mouse.y - centerY) / (window.innerHeight / 2), -1, 1) }
      : { x: 0, y: 0 }
    item.pointer = { x: item.pointer.x + (goal.x - item.pointer.x) * follow, y: item.pointer.y + (goal.y - item.pointer.y) * follow }
    const since = item.actedAt === null ? null : still.matches ? DONE : (now - item.actedAt) / 1000
    const rise = still.matches ? 0 : clamp(1 - centerY / (window.innerHeight / 2), -1, 1)
    vignette.update({ progress: item.progress, rise, pointer: item.pointer, since })

    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const [fitWidth, fitHeight] = vignette.size
    const distance = Math.max(fitHeight, fitWidth / camera.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const yaw = vignette.yaw + item.pointer.x * 0.16
    const pitch = 0.12 - item.pointer.y * 0.08
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance)
    camera.lookAt(0, 0, 0)

    renderer.setViewport(0, 0, width, height)
    renderer.setScissor(0, 0, width, height)
    renderer.setClearAlpha(vignette.transparent ? 0 : 1)
    renderer.render(item.scene, camera)
    if (vignette.transparent) context.clearRect(0, 0, width, height)
    context.drawImage(renderer.domElement, 0, buffer.height - height, width, height, 0, 0, width, height)
    canvas.dataset.drawn = ""
  }

  const tick = (now: number) => {
    const delta = clamp((now - last) / 1000, 0, 0.1)
    last = now
    const shown = [...items.values()].filter((item) => item.visible && item.ready)
    // Le premier dessin d'un objet est le plus lourd : un seul par image.
    const isNew = ({ canvas }: Item) => canvas.dataset.drawn === undefined
    const firstNew = shown.find(isNew)
    for (const item of shown) if (item === firstNew || !isNew(item)) draw(item, delta, now)
    // Sans mouvement, une image suffit : la suivante viendra d'une action ou d'un redimensionnement.
    frame = shown.length > 0 && (!still.matches || shown.some(isNew)) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const item = items.get(entry.target as HTMLCanvasElement)
      if (item) item.visible = entry.isIntersecting
    }
    wake()
  }, { rootMargin: "10% 0px" })
  const sizes = new ResizeObserver(wake)
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "mouse") Object.assign(mouse, { x: event.clientX, y: event.clientY, known: true })
  }
  const onLost = () => {
    for (const { canvas } of items.values()) canvas.hidden = true
  }
  window.addEventListener("pointermove", onPointer, { passive: true })
  still.addEventListener("change", wake)
  renderer.domElement.addEventListener("webglcontextlost", onLost)

  const add = (canvas: HTMLCanvasElement, name: VignetteName) => {
    const vignette: VignetteScene = vignettes[name](materials)
    const context = canvas.getContext("2d", { alpha: vignette.transparent ?? false })
    if (!context) throw new Error("Canvas 2D indisponible")
    const scene = new THREE.Scene()
    scene.environment = studio.texture
    scene.add(vignette.root)
    const [key] = [[0xf4f6ff, 1.7, -5, 6, 7], [0xdfe8ff, 3, -6, 4, -6], [0xfff1e2, 3, 7, 5, -5]].map(([color, power, x, y, z]) => {
      const light = new THREE.DirectionalLight(color, power)
      light.position.set(x, y, z)
      scene.add(light)
      return light
    })
    const item: Item = { canvas, context, vignette, scene, visible: false, ready: false, progress: null, actedAt: null, pointer: { x: 0, y: 0 } }
    items.set(canvas, item)
    Promise.resolve(vignette.loaded)
      .then(pause)
      .then(() => {
        castShadows(vignette.root, key, 4)
        return renderer.compileAsync(scene, camera)
      })
      .then(() => {
        item.ready = true
        if (items.has(canvas)) wake()
        else disposeMeshes(scene) // retiré de la page pendant le chargement
      })
      .catch((error: unknown) => {
        console.error("Objet 3D indisponible, texte seul", error)
        canvas.hidden = true
      })
    visibility.observe(canvas)
    sizes.observe(canvas)
  }

  /** Le visiteur a appuyé : l'objet répond. */
  const act = (canvas: HTMLCanvasElement) => {
    const item = items.get(canvas)
    if (item) item.actedAt = performance.now()
    wake()
  }

  const remove = (canvas: HTMLCanvasElement) => {
    const item = items.get(canvas)
    if (!item) return
    items.delete(canvas)
    visibility.unobserve(canvas)
    sizes.unobserve(canvas)
    item.scene.traverse((node) => {
      const material = node instanceof THREE.Sprite || node instanceof THREE.Mesh ? node.material : null
      if (material && "map" in material && material.map instanceof THREE.Texture) material.map.dispose()
      if (node instanceof THREE.Sprite) node.material.dispose()
    })
    disposeMeshes(item.scene)
    if (items.size > 0) return
    cancelAnimationFrame(frame)
    visibility.disconnect()
    sizes.disconnect()
    window.removeEventListener("pointermove", onPointer)
    still.removeEventListener("change", wake)
    renderer.domElement.removeEventListener("webglcontextlost", onLost)
    studio.dispose()
    renderer.dispose()
    stage = null
  }

  return { add, act, remove }
}

let stage: ReturnType<typeof createStage> | null = null

export function getStage() {
  stage ??= createStage()
  return stage
}
