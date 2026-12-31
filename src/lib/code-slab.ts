import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

const WIDTH = 4.7
const HEIGHT = 3.2
const DEPTH = 0.1
const TILT = -0.16
const PIXELS = 440 // par unité
const LINE = 0.232
const TOP = 0.3
const LEFT = 0.32
const FONT_SIZE = 0.128
const AMBER = 0xff9d3c

/** Le code gravé. Une ligne [fausse, corrigée] par relecteur. */
const CODE: readonly (string | readonly [string, string])[] = [
  "export async function payer(panier) {",
  "  const client = await session()",
  ["  const total = panier.total", "  const total = calculer(panier.lignes)"],
  "  verifierStock(panier.lignes)",
  "",
  '  if (total <= 0) throw new Error("Panier vide")',
  ["  await debiter(client, total)", "  await debiter(client, total, panier.id)"],
  "  await envoyerRecu(client)",
  "",
  "  const commande = { client, total }",
  ["  return { ok: true }", "  return enregistrer(commande)"],
  "}",
]

function drawText(lines: readonly { text: string; row: number }[]) {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH * PIXELS
  canvas.height = HEIGHT * PIXELS
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas 2D indisponible")
  context.fillStyle = "#fff"
  context.font = `500 ${FONT_SIZE * PIXELS}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`
  context.textBaseline = "middle"
  for (const { text, row } of lines) context.fillText(text, LEFT * PIXELS, (TOP + row * LINE) * PIXELS)
  const texture = new THREE.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

/** La plaque de verre où le code est gravé, posée sur sa tranche et inclinée. */
export function createCodeSlab(environment: THREE.Texture) {
  const root = new THREE.Group()
  root.rotation.x = TILT

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(WIDTH, HEIGHT, DEPTH, 6, 0.045),
    new THREE.MeshPhysicalMaterial({
      color: 0x302f2f, roughness: 0.55, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.5, envMap: environment, envMapIntensity: 0.12,
    }),
  )
  body.position.y = HEIGHT / 2
  root.add(body)

  const addText = (lines: readonly { text: string; row: number }[], color: number, glow: number) => {
    const map = drawText(lines)
    // Éclairé par les faisceaux ; `emissive` garde le code lisible hors de la lumière.
    const material = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: glow, map, roughness: 1, transparent: true, depthWrite: false, envMapIntensity: 0,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, HEIGHT), material)
    mesh.position.set(0, HEIGHT / 2, DEPTH / 2 + 0.004)
    root.add(mesh)
    return material
  }

  const plain = CODE.flatMap((text, row) => (typeof text === "string" ? [{ text, row }] : []))
  const calm = addText(plain, 0xe9eaec, 0.2)
  const defects = CODE.flatMap((text, row) => {
    if (typeof text === "string") return []
    const [wrong, fixed] = text
    return [{
      row,
      before: addText([{ text: wrong, row }], 0xe9eaec, 0.2),
      alarm: addText([{ text: wrong, row }], AMBER, 1.5),
      after: addText([{ text: fixed, row }], 0xffffff, 0.75),
    }]
  })

  /** Point de la plaque : u et v de 0 à 1 depuis le coin haut gauche, à `away` devant le verre. */
  const at = (u: number, v: number, away = 0) => {
    root.updateMatrixWorld()
    return root.localToWorld(new THREE.Vector3((u - 0.5) * WIDTH, (1 - v) * HEIGHT, DEPTH / 2 + away))
  }
  const rowHeight = (row: number) => (TOP + row * LINE) / HEIGHT

  /** found : le défaut est repéré ; fixed : il est corrigé. */
  const setDefect = (index: number, found: number, fixed: number) => {
    const { before, alarm, after } = defects[index]
    before.opacity = 1 - found
    // La ligne fausse s'éteint avant que la bonne n'apparaisse.
    alarm.opacity = found * Math.max(0, 1 - fixed * 2)
    after.opacity = Math.max(0, fixed * 2 - 1)
  }
  const setGlow = (power: number) => {
    calm.emissiveIntensity = power
    for (const { before } of defects) before.emissiveIntensity = power
  }
  const shake = (amount: number) => {
    root.rotation.x = TILT - amount
  }

  return { root, at, rowHeight, defectRows: defects.map(({ row }) => row), setDefect, setGlow, shake, body }
}
