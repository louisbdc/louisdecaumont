import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { castShadows, createAgent, createRigMaterials, type Agent, type Pose } from "@/lib/agent-rig"
import { createCodeSlab } from "@/lib/code-slab"
import { createStudio, disposeMeshes } from "@/lib/device-scene"

const FOV = 24
const NARROW = 0.8 // rapport largeur / hauteur sous lequel la scène passe au-dessus du texte
const SPAN = 0.16

/** Repères du défilement, de 0 à 1. Le composant s'en sert aussi pour les textes. */
export const TIMELINE = { macro: 0.14, revealed: 0.34, turns: [0.4, 0.56, 0.72], allOn: 0.88 } as const

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (from: number, to: number, value: number) => THREE.MathUtils.smootherstep(value, from, to)
const mix = THREE.MathUtils.lerp
const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const blend = (a: Pose, b: Pose, t: number): Pose => ({ head: a.head.clone().lerp(b.head, t), look: a.look.clone().lerp(b.look, t) })

/** Parcourt une suite de points à vitesse adoucie, avec un arrêt sur chacun. */
function follow(points: readonly THREE.Vector3[], progress: number) {
  const place = clamp01(progress) * (points.length - 1)
  const index = Math.min(points.length - 2, Math.floor(place))
  return points[index].clone().lerp(points[index + 1], smooth(0, 1, place - index))
}

/** Trois relecteurs autour d'une plaque de code : réveil, un tour chacun, puis ils attendent votre décision. */
export async function createAgentScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  renderer.debug.checkShaderErrors = false // la vérification bloque la page
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.setClearColor(0x050505)

  const scene = new THREE.Scene()
  const studio = createStudio(renderer)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  const materials = createRigMaterials(studio.texture)

  const addLight = (color: number, power: number, x: number, y: number, z: number) => {
    const light = new THREE.DirectionalLight(color, power)
    light.position.set(x, y, z)
    scene.add(light)
    return light
  }
  const key = addLight(0xf4f6ff, 0, -5, 6, 7)
  const rims = [addLight(0xdfe8ff, 0, -6, 4, -6), addLight(0xfff1e2, 0, 7, 5, -5)]

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(7.4, 0.26, 2.3, 6, 0.1), materials.shell)
  plinth.position.set(0, -0.13, -0.45)
  const slab = createCodeSlab(studio.texture)
  slab.root.position.set(0, -0.02, 0.25)
  scene.add(plinth, slab.root)

  const agents: readonly Agent[] = [
    createAgent("single", vec(-3.05, 0, -0.55), 2.15, materials),
    createAgent("slit", vec(0, 0, -1.1), 3.3, materials), // assez long pour passer au-dessus de la plaque, pas à travers
    createAgent("pair", vec(3.05, 0, -0.55), 2.15, materials),
  ]
  for (const agent of agents) scene.add(agent.root)
  castShadows(scene, key, 6)
  slab.body.receiveShadow = false // le code reste lisible

  const row = (index: number) => slab.rowHeight(index)
  const [first, second, third] = slab.defectRows
  const targets = [slab.at(0.3, row(first)), slab.at(0.36, row(second)), slab.at(0.3, row(third))]
  const asleep: readonly Pose[] = [
    { head: vec(-3.3, 1.5, 0.75), look: vec(-3.2, -0.4, 1.8) },
    { head: vec(0, 3.75, 0.7), look: vec(0, 3.75, 6) },
    { head: vec(3.3, 1.5, 0.75), look: vec(3.2, -0.4, 1.8) },
  ]
  const ready: readonly Pose[] = [
    { head: vec(-3.35, 3.05, 1.1), look: slab.at(0.25, 0.4) },
    { head: vec(0, 4.15, 0.75), look: slab.at(0.5, 0.35) },
    { head: vec(3.35, 3.05, 1.1), look: slab.at(0.75, 0.4) },
  ]
  const waiting: readonly THREE.Vector3[] = [vec(-1.95, 2.95, 1.9), vec(0, 3.75, 1.35), vec(1.95, 2.95, 1.9)]

  /** Le travail de chacun, p allant de 0 à 1 pendant son tour. */
  const work: readonly ((p: number) => Pose)[] = [
    // Le critique lit ligne à ligne et s'arrête sur le défaut.
    (p) => ({
      head: vec(-2.6, 3, 2.4).lerp(vec(-2.2, 2.7, 2.6), smooth(0, 0.5, p)),
      look: follow([slab.at(0.2, row(0)), slab.at(0.6, row(0)), slab.at(0.2, row(1)), slab.at(0.6, row(1)), targets[0]], p / 0.5),
    }),
    // Le casseur frappe trois fois au même endroit.
    (p) => {
      const push = knock(p)
      return { head: vec(1, 3.85 - push * 0.3, 2.1 - push * 0.35), look: targets[1] }
    },
    // Le testeur suit le parcours, du début à la fin.
    (p) => ({
      head: vec(2.7, 3, 2.3).lerp(vec(2.1, 2.1, 2.6), smooth(0.1, 0.55, p)),
      look: follow([slab.at(0.45, row(0)), slab.at(0.4, row(5)), slab.at(0.45, row(9)), targets[2]], p / 0.55),
    }),
  ]
  const knock = (p: number) => (p > 0.15 && p < 0.6 ? Math.sin(((p - 0.15) / 0.45) * Math.PI * 3) ** 4 : 0)

  let width = 1
  let height = 1
  const resize = (w: number, h: number) => {
    width = w
    height = h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  const placeCamera = (t: number) => {
    const narrow = camera.aspect < NARROW
    const back = smooth(TIMELINE.macro * 0.5, TIMELINE.revealed, t)
    const end = smooth(TIMELINE.allOn - 0.03, 0.98, t)
    const [one, two, three] = TIMELINE.turns.map((start) => smooth(start - 0.05, start + 0.02, t) * (1 - smooth(start + SPAN - 0.05, start + SPAN + 0.02, t)))
    const close = Math.max(one, two, three)
    const fit = narrow
      ? mix(mix(8.6, 7.4, close), 5.6, end) / camera.aspect
      : mix(Math.max(mix(6.6, 5.7, close), 11.5 / camera.aspect), Math.max(4.3, 7 / camera.aspect), end)
    const far = fit / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const distance = Math.exp(mix(Math.log(narrow ? 6.6 : 3.4), Math.log(far), back)) // recul régulier pour l'œil
    const swing = mix(0.42, 0, back) + (one * 0.2 - three * 0.2) + (1 - close) * back * (1 - end) * 0.12
    // Le texte est à gauche, sauf pour le troisième : la scène lui laisse la place.
    const side = narrow ? 0 : (1 - end) * mix(fit * camera.aspect * 0.13, -fit * camera.aspect * 0.13, smooth(TIMELINE.turns[2] - 0.05, TIMELINE.turns[2] + 0.03, t))
    const target = vec(0, 3.75, 1.1).lerp(vec(-side, mix(2.1, 3.25 - fit * 0.12, end) - (narrow ? fit * 0.17 : 0), 0.4), back)
    camera.position.set(target.x + Math.sin(swing) * distance, target.y + mix(-0.25, distance * 0.1, back), target.z + Math.cos(swing) * distance)
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }

  const projected = new THREE.Vector3()
  const toScreen = (point: THREE.Vector3) => {
    projected.copy(point).project(camera)
    return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height }
  }

  /** Dessine l'instant t et renvoie, en pixels, la ligne de code que chaque relecteur corrige. */
  const render = (t: number) => {
    placeCamera(t)
    let strike = 0
    agents.forEach((agent, index) => {
      const start = TIMELINE.turns[index]
      const p = clamp01((t - start) / (SPAN - 0.02))
      const wake = index === 1 ? smooth(0.05, TIMELINE.macro, t) : smooth(0.18 + index * 0.02, 0.27 + index * 0.02, t)
      const rise = smooth(0.17 + index * 0.02, TIMELINE.revealed, t)
      const busy = smooth(start - 0.04, start + 0.015, t) * (1 - smooth(start + SPAN - 0.035, start + SPAN + 0.02, t))
      // À la fin, l'un après l'autre, ils se tournent vers le visiteur.
      const turned = smooth(TIMELINE.allOn - 0.01 + index * 0.018, 0.94 + index * 0.018, t)
      const working = blend(blend(asleep[index], ready[index], rise), work[index](p), busy)
      agent.pose(blend(working, { head: waiting[index], look: camera.position }, turned), wake * mix(0.45, 1, Math.max(busy, turned)), busy * (1 - turned))
      slab.setDefect(index, smooth(0.42, 0.52, p), smooth(0.74, 0.86, p))
      if (index === 1) strike = knock(p) * busy
    })
    slab.shake(strike * 0.012)
    const back = smooth(TIMELINE.macro * 0.5, TIMELINE.revealed, t)
    const end = smooth(TIMELINE.allOn - 0.03, 0.96, t)
    slab.setGlow(mix(0, 0.3, back) * mix(1, 0.3, end))
    key.intensity = mix(0.25, 1.5, back)
    for (const rim of rims) rim.intensity = mix(1.2, 3.2, back)
    const turn = -0.9 + t * 2.2 // les reflets glissent sur le métal pendant tout le défilement
    const awake = mix(0.3, 1, smooth(0.04, TIMELINE.macro, t)) // sombre tant que le titre se lit
    for (const material of Object.values(materials)) material.envMapIntensity = awake * (material === materials.glass ? 0.4 : 1.5)
    for (const material of [...Object.values(materials), slab.body.material as THREE.MeshPhysicalMaterial]) material.envMapRotation.set(0, turn, 0)
    renderer.render(scene, camera)
    return slab.defectRows.map((defect, index) => toScreen(slab.at(index === 2 ? 0.72 : 0.06, row(defect))))
  }

  const dispose = () => {
    scene.traverse((node) => {
      if (node instanceof THREE.Sprite) {
        node.material.map?.dispose()
        node.material.dispose()
      }
      if (node instanceof THREE.Mesh && node.material instanceof THREE.MeshStandardMaterial) node.material.map?.dispose()
    })
    disposeMeshes(scene)
    studio.dispose()
    renderer.dispose()
  }

  await renderer.compileAsync(scene, camera) // hors du fil principal, avant la première image
  return { resize, render, dispose }
}
