import * as THREE from "three"
import { createStudio, disposeMeshes, loadModel } from "@/lib/device-scene"

const LENS_COUNT = 3
const FOV = 24
const NARROW = 0.8 // rapport largeur / hauteur sous lequel l'objet passe au-dessus du texte
const DIMMED = 0.05

/** Repères du défilement, de 0 à 1. Le composant s'en sert aussi pour les textes. */
export const TIMELINE = { macro: 0.14, revealed: 0.32, lenses: [0.4, 0.56, 0.72], allOn: 0.88 } as const
const LENS_SPAN = 0.16

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from))
  return t * t * t * (t * (6 * t - 15) + 10)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Traitement antireflet : le verre n'ajoute que ses reflets, sans assombrir ce qu'il recouvre. */
function coatedGlass(tint: number, thickness: number) {
  return new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    specularColor: new THREE.Color(tint),
    roughness: 0.03,
    ior: 1.7,
    iridescence: 0.35,
    iridescenceIOR: 1.5,
    iridescenceThicknessMinimum: thickness,
    iridescenceThicknessMaximum: thickness,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
}

const GLASSES: Readonly<Record<string, readonly [number, number]>> = {
  VerrePlat: [0x55585c, 200],
  VerreAvant: [0xe4ecff, 340],
  VerreInterieur: [0xd8d4ff, 420],
}

/** Les trois objectifs : gros plan dans le noir, recul, puis chacun s'allume à son tour. */
export async function createLensScene(canvas: HTMLCanvasElement) {
  const gltf = await loadModel("/3d/objectifs.glb")
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.setClearColor(0x050505)

  const scene = new THREE.Scene()
  const studio = createStudio(renderer)
  scene.environment = studio.texture
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)

  const model = new THREE.Group()
  model.add(gltf.scene)
  gltf.scene.rotation.x = Math.PI / 2 // dressé, objectifs vers la caméra
  scene.add(model)
  model.updateMatrixWorld(true)

  // Chaque groupe a ses propres matières : on règle sa lumière sans toucher aux autres.
  const prepare = (root: THREE.Object3D, skipped: readonly THREE.Object3D[] = []) => {
    const materials: THREE.MeshStandardMaterial[] = []
    const visit = (node: THREE.Object3D) => {
      if (skipped.includes(node)) return
      node.children.forEach(visit)
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return
      const glass = GLASSES[node.material.name]
      const material = glass ? coatedGlass(...glass) : node.material.clone()
      material.envMap = studio.texture
      node.material = material
      materials.push(material)
    }
    visit(root)
    return materials
  }
  const groups = Array.from({ length: LENS_COUNT }, (_, index) => {
    const group = gltf.scene.getObjectByName(`Objectif${index + 1}`)
    if (!group) throw new Error("Modèle des objectifs incomplet")
    return { group, center: group.getWorldPosition(new THREE.Vector3()), materials: prepare(group) }
  })
  const bodyMaterials = prepare(gltf.scene, groups.map(({ group }) => group))

  const setLight = (materials: readonly THREE.MeshStandardMaterial[], light: number, turn: number) => {
    for (const material of materials) {
      material.envMapIntensity = light
      material.envMapRotation.set(0, turn, 0)
    }
  }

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

  const target = new THREE.Vector3()
  const macroTarget = groups[2].center
  const projected = new THREE.Vector3()

  /** Dessine l'instant t et renvoie la place de chaque objectif à l'écran, en pixels. */
  const render = (t: number) => {
    const narrow = camera.aspect < NARROW
    const back = smooth(TIMELINE.macro * 0.4, TIMELINE.revealed, t)
    const fit = narrow ? 9.2 / camera.aspect : 12.6
    const far = fit / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    // Recul à vitesse constante pour l'œil : on interpole le logarithme de la distance.
    const distance = Math.exp(mix(Math.log(3.1), Math.log(far), back))
    const swing = mix(0.5, 0, back) + Math.sin(clamp01((t - TIMELINE.revealed) / (1 - TIMELINE.revealed)) * Math.PI * 2) * 0.1 * back
    target.copy(macroTarget).lerp(new THREE.Vector3(narrow ? 0 : 0.25, narrow ? -fit * 0.17 : -0.7, 0), back)
    camera.position.set(target.x + Math.sin(swing) * distance, target.y + mix(-0.5, 0.35, back), target.z + Math.cos(swing) * distance)
    camera.lookAt(target)
    camera.updateMatrixWorld()

    const awake = mix(0.16, 1, smooth(0.05, TIMELINE.macro + 0.02, t)) // sombre tant que le titre se lit
    const focusing = smooth(TIMELINE.revealed, TIMELINE.lenses[0], t) * (1 - smooth(TIMELINE.allOn - 0.03, TIMELINE.allOn + 0.03, t))
    const turn = -0.9 + t * 2.6 // les reflets glissent sur le verre pendant tout le défilement
    setLight(bodyMaterials, mix(mix(0.02, narrow ? 0.55 : 0.75, back), DIMMED, focusing), turn)
    groups.forEach(({ materials }, index) => {
      const start = TIMELINE.lenses[index]
      const lit = smooth(start - 0.02, start + 0.03, t) * (1 - smooth(start + LENS_SPAN - 0.03, start + LENS_SPAN + 0.02, t))
      const resting = index === 2 ? mix(awake, 1, back) : back
      setLight(materials, mix(resting * 1.2, mix(DIMMED, 1.9, lit), focusing), turn)
    })
    renderer.render(scene, camera)

    return groups.map(({ center }) => {
      projected.copy(center).project(camera)
      return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height }
    })
  }

  const dispose = () => {
    disposeMeshes(scene)
    studio.dispose()
    renderer.dispose()
  }

  return { resize, render, dispose }
}
