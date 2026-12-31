import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { createAgent, createRigMaterials, type Face } from "@/lib/agent-rig"

export interface Frame {
  /** Avancée du défilement, de 0 à 1. */
  readonly progress: number
  /** Position de la souris autour de l'objet, de -1 à 1. */
  readonly pointer: { readonly x: number; readonly y: number }
  /** Secondes depuis la dernière action du visiteur, ou null. */
  readonly since: number | null
}

export interface VignetteScene {
  readonly root: THREE.Group
  /** Largeur et hauteur à faire tenir dans l'image. */
  readonly size: readonly [number, number]
  readonly yaw: number
  readonly update: (frame: Frame) => void
  /** Image à charger avant le premier dessin. */
  readonly loaded?: Promise<unknown>
  /** Laisse voir la page derrière l'objet, au lieu du fond noir. */
  readonly transparent?: boolean
}

type Materials = ReturnType<typeof createRigMaterials>
type Build = (materials: Materials) => VignetteScene

const PALE = 0xe9eaec
const AMBER = 0xff9d3c
const WARM = 0xfff0dc
const { smootherstep, lerp } = THREE.MathUtils

function box(width: number, height: number, depth: number, material: THREE.Material, radius = 0.05) {
  return new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 5, Math.min(radius, width / 2.1, height / 2.1, depth / 2.1)), material)
}

const flat = (color: number, power = 1) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) })

/** Un trait lumineux ancré à gauche : son échelle en X l'écrit. */
function bar(width: number, x: number, y: number, z: number, power = 0.55) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.07).translate(width / 2, 0, 0), flat(PALE, power))
  mesh.position.set(x, y, z)
  return mesh
}

function plate(width: number, height: number) {
  return box(width, height, 0.1, new THREE.MeshStandardMaterial({ color: 0x302f2f, roughness: 0.5, metalness: 0.2 }), 0.045)
}

function sentence(lines: readonly string[], width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width * 360
  canvas.height = height * 360
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas 2D indisponible")
  context.fillStyle = "#fff"
  context.font = `600 82px ${getComputedStyle(document.body).fontFamily}`
  context.textBaseline = "middle"
  lines.forEach((line, index) => context.fillText(line, 72, canvas.height / 2 + (index - (lines.length - 1) / 2) * 104))
  const map = new THREE.CanvasTexture(canvas)
  map.anisotropy = 8
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
}

const frameTheRequest: Build = (materials) => {
  const root = new THREE.Group()
  const tile = new THREE.Group()
  const text = sentence(["Mes clients doivent", "réserver en ligne."], 2.9, 1.5)
  text.position.z = 0.055
  tile.add(plate(2.9, 1.5), text)
  root.add(tile)
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => {
    const corner = new THREE.Group()
    const across = box(0.5, 0.09, 0.26, materials.steel, 0.03)
    const down = box(0.09, 0.5, 0.26, materials.steel, 0.03)
    across.position.x = -x * 0.205
    down.position.y = -y * 0.205
    corner.add(across, down)
    root.add(corner)
    return { corner, x, y }
  })
  return {
    root, size: [5, 3.2], yaw: -0.3,
    update: ({ progress }) => {
      const closed = smootherstep(progress, 0.15, 0.8)
      tile.rotation.z = lerp(0.22, 0, closed)
      text.material.opacity = lerp(0.12, 1, smootherstep(progress, 0.4, 0.9))
      for (const { corner, x, y } of corners) corner.position.set(x * lerp(2.1, 1.53, closed), y * lerp(1.35, 0.83, closed), 0)
    },
  }
}

const splitTheWork: Build = () => {
  const root = new THREE.Group()
  const tiles = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y], index) => {
    const tile = new THREE.Group()
    tile.add(plate(1.42, 0.74), bar(0.5 + index * 0.14, -0.54, 0.14, 0.056), bar(1 - index * 0.16, -0.54, -0.06, 0.056, 0.3))
    root.add(tile)
    return { tile, x, y, depth: [0.5, -0.25, -0.1, 0.75][index] }
  })
  return {
    root, size: [4.2, 2.7], yaw: -0.55,
    update: ({ progress }) => {
      const apart = smootherstep(progress, 0.2, 0.85)
      for (const { tile, x, y, depth } of tiles) tile.position.set(x * lerp(0.715, 0.98, apart), y * lerp(0.375, 0.56, apart), depth * apart)
    },
  }
}

const CODE_LINES = [1.5, 2.1, 1.7, 1.25, 1.9] as const
const WRONG_LINE = 2

function codeTile() {
  const tile = new THREE.Group()
  const lines = CODE_LINES.map((width, index) => bar(width, -1.2 + (index % 4 === 0 ? 0 : 0.18), 0.52 - index * 0.26, 0.056))
  tile.add(plate(2.9, 1.7), ...lines)
  const pale = new THREE.Color(PALE).multiplyScalar(0.55)
  const amber = new THREE.Color(AMBER)
  const fixed = new THREE.Color(0xffffff)
  /** found : la ligne fausse est repérée ; repaired : elle est corrigée. */
  const mark = (found: number, repaired: number) => {
    lines[WRONG_LINE].material.color.copy(pale).lerp(amber, found).lerp(fixed, repaired)
  }
  return { tile, lines, mark }
}

const writeAndTest: Build = () => {
  const root = new THREE.Group()
  const { tile, lines, mark } = codeTile()
  const cursor = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.17), flat(WARM, 1.4))
  root.add(tile, cursor)
  return {
    root, size: [4, 2.7], yaw: 0.35,
    update: ({ progress }) => {
      const written = smootherstep(progress, 0.1, 0.72) * lines.length
      lines.forEach((line, index) => { line.scale.x = Math.max(0.001, Math.min(1, written - index)) })
      const current = Math.min(lines.length - 1, Math.floor(written))
      const line = lines[current]
      cursor.position.set(line.position.x + CODE_LINES[current] * line.scale.x + 0.08, line.position.y, 0.057)
      mark(smootherstep(progress, 0.48, 0.58), smootherstep(progress, 0.82, 0.92))
    },
  }
}

const review: Build = (materials) => {
  const root = new THREE.Group()
  const { tile, lines, mark } = codeTile()
  tile.position.set(0.75, -0.25, 0)
  const agent = createAgent("single", new THREE.Vector3(-1.35, -1.5, -0.1), 1.35, materials)
  root.add(tile, agent.root)
  return {
    root, size: [5, 4.4], yaw: 0.12,
    update: ({ progress }) => {
      const read = smootherstep(progress, 0.1, 0.6)
      const y = lerp(lines[0].position.y, lines[WRONG_LINE].position.y, read) - 0.25
      agent.pose(
        { head: new THREE.Vector3(-0.95, 1.05, 1.15), look: new THREE.Vector3(0.35 + Math.sin(read * Math.PI * 3) * 0.55 * (1 - read), y + 0.1, 0.05) },
        1, smootherstep(progress, 0, 0.15) * 0.8,
      )
      mark(smootherstep(progress, 0.55, 0.65), smootherstep(progress, 0.82, 0.92))
    },
  }
}

function screen(width: number, height: number, materials: Materials, columns: number) {
  const group = new THREE.Group()
  const page = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.12, height - 0.12), flat(0xf5f5f4, 0.9))
  page.position.z = 0.056
  const ink = (w: number, h: number, x: number, y: number, tone: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flat(tone))
    mesh.position.set(x, y, 0.06)
    group.add(mesh)
  }
  group.add(box(width, height, 0.1, materials.shell, 0.045), page)
  const inner = width - 0.36
  ink(inner, height * 0.36, 0, height * 0.2, 0x1b1d21)
  ink(inner * 0.62, 0.07, -inner * 0.19, -height * 0.07, 0x1b1d21)
  for (let index = 0; index < columns; index++) {
    const cell = (inner - 0.1 * (columns - 1)) / columns
    ink(cell, height * 0.2, -inner / 2 + cell / 2 + index * (cell + 0.1), -height * 0.28, 0xb9bbbf)
  }
  return group
}

const seeItWork: Build = (materials) => {
  const root = new THREE.Group()
  const desktop = screen(2.9, 1.85, materials, 3)
  const phone = screen(0.85, 1.7, materials, 1)
  root.add(desktop, phone)
  return {
    root, size: [4.4, 2.9], yaw: -0.4,
    update: ({ progress }) => {
      const out = smootherstep(progress, 0.2, 0.85)
      desktop.position.x = lerp(0, -0.35, out)
      phone.position.set(lerp(0.4, 1.35, out), lerp(0, -0.25, out), lerp(-0.4, 0.75, smootherstep(progress, 0.2, 0.6)))
      phone.rotation.y = lerp(0, -0.25, out)
    },
  }
}

const release: Build = (materials) => {
  const root = new THREE.Group()
  const lathe = (points: readonly (readonly [number, number])[], material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 96), material)
    root.add(mesh)
    return mesh
  }
  const housing = box(2.7, 0.42, 2.7, materials.shell, 0.16)
  housing.position.y = -0.21
  root.add(housing)
  lathe([[1.08, 0], [1.08, 0.1], [1.04, 0.14], [0.94, 0.14], [0.9, 0.1], [0.9, 0]], materials.steel)
  const ring = flat(WARM)
  lathe([[1.2, 0.004], [1.14, 0.004]], ring)
  const surface = new THREE.MeshStandardMaterial({ color: 0xe9e7e2, roughness: 0.42, metalness: 0, envMapIntensity: 0.5, emissive: WARM, emissiveIntensity: 0 })
  const cap = lathe(
    [[0.86, 0], [0.86, 0.3], [0.83, 0.36], [0.77, 0.385], [0.5, 0.4], [0, 0.405]],
    surface,
  )
  root.rotation.x = 0.75
  return {
    root, size: [4, 2.9], yaw: 0.5,
    update: ({ since }) => {
      const down = since === null ? 0 : smootherstep(since, 0, 0.12) * (1 - 0.6 * smootherstep(since, 0.16, 0.4))
      const live = since === null ? 0 : smootherstep(since, 0.1, 0.5)
      cap.position.y = -0.2 * down
      ring.color.set(WARM).multiplyScalar(lerp(0.08, 1.6, live))
      surface.emissiveIntensity = live * 0.35
    },
  }
}

const portrait = (face: Face): Build => (materials) => {
  const root = new THREE.Group()
  const agent = createAgent(face, new THREE.Vector3(0.5, -2.6, -1.3), 1.9, materials)
  root.add(agent.root)
  return {
    root, size: [2.3, 2], yaw: -0.18,
    update: ({ progress, pointer }) =>
      agent.pose(
        { head: new THREE.Vector3(0, -0.2, 0), look: new THREE.Vector3(-0.8 + pointer.x * 4, 0.2 - pointer.y * 2.6 - (1 - progress) * 5, 6) },
        smootherstep(progress, 0.25, 0.7), 0,
      ),
  }
}

/** Les trois relecteurs réunis, qui suivent la souris du regard. */
const team: Build = (materials) => {
  const root = new THREE.Group()
  const agents = (["single", "slit", "pair"] as const).map((face, index) => {
    const x = (index - 1) * 1.75
    const agent = createAgent(face, new THREE.Vector3(x * 1.15, -3, -1.6), 2.1, materials)
    root.add(agent.root)
    return { agent, head: new THREE.Vector3(x, index === 1 ? 0.65 : -0.25, index === 1 ? -0.5 : 0) }
  })
  return {
    root, size: [5.4, 4], yaw: -0.12,
    update: ({ pointer }) => {
      agents.forEach(({ agent, head }, index) => {
        const attention = 1 - Math.abs(index - 1) * 0.12
        agent.pose({ head, look: new THREE.Vector3(-0.5 + pointer.x * 5 * attention, 0.3 - pointer.y * 3, 7) }, 1, 0)
      })
    },
  }
}

/** Une feuille de règles qui se cochent l'une après l'autre. */
const rules: Build = () => {
  const root = new THREE.Group()
  root.add(plate(2.3, 2.9))
  const rows = [1.2, 0.95, 1.3, 1.05].map((width, index) => {
    const y = 0.93 - index * 0.62
    const square = box(0.34, 0.34, 0.08, new THREE.MeshStandardMaterial({ color: 0x4a4a4d, roughness: 0.4, metalness: 0.3 }), 0.03)
    square.position.set(-0.76, y, 0.06)
    const ink = flat(WARM, 1.2)
    const stroke = (length: number, x: number, dy: number, angle: number) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.045).translate(length / 2, 0, 0), ink)
      mesh.position.set(x, y + dy, 0.105)
      mesh.rotation.z = angle
      return mesh
    }
    const down = stroke(0.11, -0.86, 0.01, -Math.PI / 4)
    const up = stroke(0.24, -0.8, -0.075, Math.PI / 3.4)
    const lines = [bar(width, -0.42, y + 0.07, 0.056), bar(width * 0.66, -0.42, y - 0.09, 0.056, 0.25)]
    root.add(square, down, up, ...lines)
    return { down, up, title: lines[0] }
  })
  const dim = new THREE.Color(PALE).multiplyScalar(0.25)
  const lit = new THREE.Color(PALE).multiplyScalar(0.8)
  return {
    root, size: [3.7, 3.7], yaw: 0.45,
    update: ({ progress }) => {
      rows.forEach(({ down, up, title }, index) => {
        const start = 0.25 + index * 0.16
        down.scale.x = Math.max(0.001, smootherstep(progress, start, start + 0.05))
        up.scale.x = Math.max(0.001, smootherstep(progress, start + 0.05, start + 0.13))
        title.material.color.copy(dim).lerp(lit, smootherstep(progress, start, start + 0.13))
      })
    },
  }
}

/** Un appareil en vue éclatée : la souris et le défilement écartent ses couches. */
const exploded: Build = (materials) => {
  const root = new THREE.Group()
  root.rotation.x = 0.42
  const layer = (rest: number, open: number, ...parts: readonly THREE.Object3D[]) => {
    const group = new THREE.Group()
    group.add(...parts)
    root.add(group)
    return { group, rest, open }
  }
  const at = <T extends THREE.Object3D>(part: T, x: number, y: number, z: number) => {
    part.position.set(x, y, z)
    return part
  }
  const disc = (radius: number, height: number, material: THREE.Material) => new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64), material)
  const circuit = new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.55, metalness: 0.3 })
  const cell = new THREE.MeshStandardMaterial({ color: 0xb9babd, roughness: 0.45, metalness: 0.4 })
  const glow = flat(WARM, 1.5)
  const screws = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(disc(0.075, 0.09, materials.steel), x * 1.02, 0.04, z * 1.02))
  const chips = [[-0.55, -0.5, 0.62, 0.5], [0.45, -0.6, 0.42, 0.34], [0.62, 0.1, 0.3, 0.62], [-0.65, 0.42, 0.4, 0.3], [-0.05, 0.62, 0.5, 0.24]]
    .map(([x, z, width, depth]) => at(box(width, 0.12, depth, materials.dark, 0.02), x, 0.08, z))
  const pins = Array.from({ length: 9 }, (_, index) => at(box(0.05, 0.05, 0.16, materials.steel, 0.01), -0.85 + index * 0.075, 0.05, -0.92))
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 24, 96), materials.steel)
  ring.rotation.x = Math.PI / 2
  const layers = [
    layer(-0.3, -1.45, box(2.5, 0.3, 2.5, materials.shell, 0.14)),
    layer(-0.12, -0.72, box(1.75, 0.2, 1.3, cell, 0.07), at(box(0.3, 0.1, 0.5, materials.dark, 0.03), 1, 0, 0)),
    layer(0, 0, box(2.2, 0.07, 2.2, circuit, 0.03), ...chips, ...pins, ...screws),
    layer(0.12, 0.72, disc(0.5, 0.16, materials.dark), at(disc(0.34, 0.03, glow), 0, 0.09, 0)),
    layer(0.3, 1.45, box(2.5, 0.22, 2.5, materials.shell, 0.1), at(ring, 0, 0.12, 0), at(disc(0.52, 0.04, materials.glass), 0, 0.12, 0)),
  ]
  return {
    root, size: [5.1, 5.5], yaw: 0.62,
    update: ({ progress, pointer }) => {
      const open = smootherstep(progress, 0, 0.7) * THREE.MathUtils.clamp(0.82 + pointer.x * 0.3, 0.2, 1)
      for (const { group, rest, open: far } of layers) group.position.y = lerp(rest, far, open)
      root.rotation.y = pointer.x * 0.35
    },
  }
}

const CRACK = [[0.1, 0.12], [-0.28, 0.42], [-0.62, 0.4], [-0.95, 0.72]] as const
const BRANCHES = [CRACK, [[0.1, 0.12], [0.5, -0.1], [0.72, -0.44], [1.1, -0.6]], [[0.1, 0.12], [-0.05, -0.28], [-0.4, -0.5], [-0.5, -0.8]], [[0.1, 0.12], [0.42, 0.44], [0.9, 0.5]]] as const
const HIT = 0.22 // secondes entre le clic et le choc

const hammer: Build = (materials) => {
  const root = new THREE.Group()
  const target = screen(2.9, 1.85, materials, 3)
  const crack = flat(AMBER, 1.3)
  Object.assign(crack, { transparent: true, depthWrite: false })
  for (const branch of BRANCHES) {
    for (let index = 1; index < branch.length; index++) {
      const [ax, ay] = branch[index - 1]
      const [bx, by] = branch[index]
      const segment = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(bx - ax, by - ay) + 0.02, 0.035), crack)
      segment.position.set((ax + bx) / 2, (ay + by) / 2, 0.066)
      segment.rotation.z = Math.atan2(by - ay, bx - ax)
      target.add(segment)
    }
  }
  const bench = box(4.2, 0.2, 1.7, materials.shell, 0.08)
  bench.position.y = -1.05
  const arm = new THREE.Group()
  arm.position.set(0.1, 1.95, 0.35)
  const handle = box(0.13, 1.7, 0.13, materials.steel, 0.05)
  handle.position.y = -0.9
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 48), materials.dark)
  head.rotation.x = Math.PI / 2
  head.position.set(0, -1.8, 0.12)
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.1, 48), materials.steel)
  face.rotation.x = Math.PI / 2
  face.position.set(0, -1.8, -0.22)
  arm.add(handle, head, face)
  root.add(target, bench, arm)
  return {
    root, size: [5.8, 4.7], yaw: -0.75,
    update: ({ since }) => {
      const strike = since === null ? 0 : smootherstep(since, 0, HIT) * (1 - smootherstep(since, HIT + 0.06, HIT + 0.7))
      arm.rotation.x = lerp(-1.05, 0.02, strike ** 2)
      const after = since === null ? -1 : since - HIT
      target.rotation.x = after > 0 ? -0.09 * Math.exp(-after * 5) * Math.cos(after * 26) : 0
      crack.opacity = after > 0 ? 1 - smootherstep(after, 1, 1.8) : 0
    },
  }
}

const padlock: Build = (materials) => {
  const root = new THREE.Group()
  const body = box(1.7, 1.35, 0.6, materials.shell, 0.18)
  body.position.y = -0.45
  const shackle = new THREE.Group()
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.115, 32, 64, Math.PI), materials.steel)
  arch.position.y = 0.45
  shackle.add(arch)
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.75, 32), materials.steel)
    leg.position.set(side * 0.5, 0.08, 0)
    shackle.add(leg)
  }
  const light = flat(WARM)
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.13, 48), light)
  hole.position.set(0, -0.36, 0.305)
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.34), light)
  slot.position.set(0, -0.56, 0.305)
  root.add(body, shackle, hole, slot)
  for (const part of root.children) part.position.y -= 0.2
  return {
    root, size: [3.4, 3.4], yaw: -0.5,
    update: ({ progress }) => {
      const closed = smootherstep(progress, 0.45, 0.75)
      shackle.position.y = lerp(0.3, -0.08, closed)
      light.color.set(WARM).multiplyScalar(lerp(0.05, 1.5, smootherstep(progress, 0.75, 0.88)))
    },
  }
}

const PHOTO = { url: "/portrait-detoure.webp", ratio: 981 / 840, width: 2.26 } as const
const FRAME = { width: 2.5, height: 2.5, bar: 0.2, depth: 0.42, y: -0.28 } as const

function roundedRectangle<T extends THREE.Path>(path: T, x: number, y: number, radius: number): T {
  path.moveTo(-x + radius, -y)
  path.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0)
  path.absarc(x - radius, y - radius, radius, 0, Math.PI / 2)
  path.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI)
  path.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5)
  return path
}

/** Le portrait sort de son cadre : buste derrière la traverse du bas, tête devant celle du haut. */
const framedPortrait: Build = () => {
  const root = new THREE.Group()
  const { width, height, bar: side, depth, y } = FRAME
  const outline = roundedRectangle(new THREE.Shape(), width / 2, height / 2, 0.2)
  outline.holes.push(roundedRectangle(new THREE.Path(), width / 2 - side, height / 2 - side, 0.09))
  const bevel = 0.025
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 }),
    new THREE.MeshStandardMaterial({ color: 0xc4c6ca, metalness: 0.75, roughness: 0.38 }),
  )
  frame.position.set(0, y, -depth / 2 + bevel)
  root.add(frame)
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(width - side, height - side),
    new THREE.MeshStandardMaterial({ color: 0x8d8d92, roughness: 0.9 }),
  )
  back.position.set(0, y, -depth / 2 + 0.03)

  const map = new THREE.Texture()
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const loaded = new THREE.ImageLoader().loadAsync(PHOTO.url).then((image) => {
    map.image = image
    map.needsUpdate = true
  })
  const photoHeight = PHOTO.width * PHOTO.ratio
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(PHOTO.width, photoHeight).translate(0, photoHeight / 2, 0),
    new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), // les couleurs de la photo restent exactes
  )
  photo.position.set(0, y - height / 2 + side * 0.6, -0.02)
  photo.rotation.x = 0.17
  root.add(back, photo)
  return {
    root, size: [2.95, 3.3], yaw: -0.34, loaded, transparent: true,
    update: ({ progress, pointer }) => {
      root.rotation.y = lerp(-0.75, 0, smootherstep(progress, 0, 1)) + pointer.x * 0.12
      root.rotation.x = pointer.y * 0.05
    },
  }
}

export const vignettes = {
  portrait: framedPortrait,
  team,
  frame: frameTheRequest,
  split: splitTheWork,
  write: writeAndTest,
  review,
  see: seeItWork,
  release,
  critic: portrait("single"),
  breaker: portrait("slit"),
  tester: portrait("pair"),
  hammer,
  padlock,
  rules,
  exploded,
} as const satisfies Record<string, Build>

export type VignetteName = keyof typeof vignettes
