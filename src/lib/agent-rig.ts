import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

/** Le regard de chaque relecteur : un œil, une fente, deux yeux. */
export type Face = "single" | "slit" | "pair"

export interface Pose {
  /** Place de la tête. */
  readonly head: THREE.Vector3
  /** Point regardé. */
  readonly look: THREE.Vector3
}

const UP = new THREE.Vector3(0, 1, 0)
const WARM = new THREE.Color(0xfff4e6)
const FRONT = 0.52 // face avant de la tête, depuis son axe
const BEAM_SPREAD = 0.19 // rayon du faisceau pour une longueur de 1
const EXPOSURE = 5.5
const BEAM_OVERSHOOT = 1.7 // le cône traverse la plaque : c'est elle qui le coupe, au bord exact de la tache

const smoothFacing = (facing: number) => THREE.MathUtils.smoothstep(facing, 0.15, 0.8)

/** Une lumière principale qui porte une ombre douce sur tout ce qui est opaque. */
export function castShadows(root: THREE.Object3D, light: THREE.DirectionalLight, extent: number) {
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.radius = 5
  light.shadow.normalBias = 0.03
  Object.assign(light.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 0.5, far: 30 })
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return
    node.castShadow = node.receiveShadow = !node.material.transparent
  })
}

/** Position du coude d'un bras à deux segments, toujours plié vers le haut. */
export function solveElbow(shoulder: THREE.Vector3, wrist: THREE.Vector3, lower: number, upper: number) {
  const reach = wrist.clone().sub(shoulder)
  const distance = THREE.MathUtils.clamp(reach.length(), Math.abs(lower - upper) + 0.01, lower + upper - 0.01)
  const along = reach.normalize()
  const bend = UP.clone().addScaledVector(along, -UP.dot(along)).normalize()
  const share = (lower ** 2 - upper ** 2 + distance ** 2) / (2 * distance)
  const lift = Math.sqrt(Math.max(0, lower ** 2 - share ** 2))
  return shoulder.clone().addScaledVector(along, share).addScaledVector(bend, lift)
}

function createMaterials(environment: THREE.Texture) {
  const metal = (color: number, roughness: number, metalness = 1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: environment, envMapIntensity: 1.5 })
  return {
    shell: metal(0x3c3e43, 0.4, 0.72),
    dark: metal(0x141518, 0.45, 0.6),
    steel: metal(0xa9abb0, 0.24),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x000000,
      roughness: 0.03,
      ior: 1.7,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      envMap: environment,
      envMapIntensity: 0.4,
    }),
  }
}
type Materials = ReturnType<typeof createMaterials>
export const createRigMaterials = createMaterials

/** Cylindre aux arêtes adoucies, couché sur l'axe X. */
function disc(radius: number, width: number, material: THREE.Material, bevel = 0.02) {
  const half = width / 2
  const profile = [
    [0, -half], [radius - bevel, -half], [radius - bevel * 0.3, -half + bevel * 0.3], [radius, -half + bevel],
    [radius, half - bevel], [radius - bevel * 0.3, half - bevel * 0.3], [radius - bevel, half], [0, half],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 56), material)
  mesh.rotation.z = Math.PI / 2
  return mesh
}

/** Deux barres parallèles et leurs articulations, le long de +Z. */
function createLink(length: number, materials: Materials) {
  const link = new THREE.Group()
  for (const side of [-1, 1]) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.17, length, 4, 0.035), materials.shell)
    bar.position.set(side * 0.13, 0, length / 2)
    link.add(bar)
  }
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, length * 0.94, 12), materials.dark)
  cable.rotation.x = Math.PI / 2
  cable.position.z = length / 2
  const brace = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.1, 0.26, 3, 0.03), materials.dark)
  brace.position.z = length * 0.5
  link.add(cable, brace)
  return link
}

function createJoint(materials: Materials) {
  const joint = new THREE.Group()
  joint.add(disc(0.18, 0.36, materials.dark), disc(0.125, 0.385, materials.steel, 0.012), disc(0.085, 0.4, materials.dark, 0.01))
  return joint
}

function createHalo() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas 2D indisponible")
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, "rgba(255,240,220,0.75)")
  gradient.addColorStop(0.18, "rgba(255,236,212,0.26)")
  gradient.addColorStop(0.5, "rgba(255,232,204,0.06)")
  gradient.addColorStop(1, "rgba(255,232,204,0)")
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(canvas)
}

/** Un œil : bague, puits sombre, anneau lumineux, lentille. */
function createEye(radius: number, materials: Materials, light: THREE.Material) {
  const eye = new THREE.Group()
  const lathe = (points: readonly (readonly [number, number])[], material: THREE.Material) => {
    const mesh = new THREE.Mesh(
      new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r * radius, z)), 72),
      material,
    )
    mesh.rotation.x = Math.PI / 2
    eye.add(mesh)
    return mesh
  }
  lathe([[1.2, -0.1], [1.2, 0.045], [1.16, 0.06], [1.06, 0.06], [1, 0.045], [0.96, -0.02]], materials.steel)
  lathe([[0.97, 0.03], [0.8, 0], [0.8, -0.03], [0.62, -0.05], [0.62, -0.08], [0, -0.08]], materials.dark)
  lathe([[0.7, -0.05], [0.68, -0.035], [0.61, -0.035], [0.59, -0.05]], light)
  lathe([[0.13, -0.06], [0.09, -0.045], [0, -0.04]], light)
  lathe([[0.98, 0.03], [0.8, 0.062], [0.55, 0.088], [0.28, 0.102], [0, 0.106]], materials.glass)
  return eye
}

function createFace(face: Face, materials: Materials, light: THREE.Material) {
  const group = new THREE.Group()
  if (face === "single") group.add(createEye(0.24, materials, light))
  if (face === "pair") {
    for (const side of [-1, 1]) {
      const eye = createEye(0.155, materials, light)
      eye.position.x = side * 0.205
      group.add(eye)
    }
  }
  if (face === "slit") {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.24, 0.1, 6, 0.05), materials.steel)
    const well = new THREE.Mesh(new RoundedBoxGeometry(0.67, 0.19, 0.1, 6, 0.045), materials.dark)
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.045, 0.03, 4, 0.014), light)
    const cover = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.18, 0.04, 6, 0.018), materials.glass)
    well.position.z = 0.012
    bar.position.z = 0.06
    cover.position.z = 0.075
    group.add(frame, well, bar, cover)
  }
  return group
}

/** Faisceau visible dans l'air : plus dense près de la tête, effacé sur les bords. */
function createBeam() {
  const geometry = new THREE.ConeGeometry(1, 1, 64, 1, true)
  geometry.translate(0, -0.5, 0)
  geometry.rotateX(-Math.PI / 2) // pointe à l'origine, ouverture vers +Z
  const material = new THREE.ShaderMaterial({
    uniforms: { power: { value: 0 }, surface: { value: 1 / BEAM_OVERSHOOT }, tint: { value: WARM } },
    vertexShader: `
      varying float along; varying vec3 vNormal; varying vec3 toEye;
      void main() {
        along = position.z;
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        toEye = normalize(-view.xyz);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float power; uniform float surface; uniform vec3 tint;
      varying float along; varying vec3 vNormal; varying vec3 toEye;
      void main() {
        float edge = pow(abs(dot(normalize(vNormal), normalize(toEye))), 1.6);
        float reach = along / surface;
        float fade = smoothstep(0.0, 0.06, reach) * mix(1.0, 0.02, smoothstep(0.0, 0.8, reach)) * (1.0 - smoothstep(0.9, 1.3, reach));
        // Un grain léger évite les bandes dans le dégradé.
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(max(vec3(0.0), tint * edge * fade * power + grain / 255.0), 1.0);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  return { mesh: new THREE.Mesh(geometry, material), material }
}

/** Un relecteur : socle, bras à deux segments, tête orientable et sa lumière. */
export function createAgent(face: Face, base: THREE.Vector3, reach: number, materials: Materials) {
  const root = new THREE.Group()
  const shoulder = base.clone().add(new THREE.Vector3(0, 0.3, 0))

  const turret = new THREE.Group()
  const plate = disc(0.38, 0.1, materials.steel)
  const column = disc(0.3, 0.24, materials.dark, 0.03)
  plate.rotation.z = column.rotation.z = 0
  plate.position.y = 0.05
  column.position.y = 0.18
  turret.add(plate, column)
  turret.position.copy(base)

  const lower = createLink(reach, materials)
  const upper = createLink(reach, materials)
  const joints = [createJoint(materials), createJoint(materials), createJoint(materials)]

  // La fourche ne tourne que sur la verticale, la tête bascule dedans, comme une nacelle.
  const yoke = new THREE.Group()
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.13, 0.2, 4, 0.05), materials.shell)
  bridge.position.y = 0.47
  yoke.add(bridge)
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.6, 0.2, 4, 0.04), materials.shell)
    cheek.position.set(side * 0.558, 0.22, 0)
    const pivot = disc(0.13, 0.1, materials.steel, 0.012)
    pivot.position.x = side * 0.57
    yoke.add(cheek, pivot)
  }

  const head = new THREE.Group()
  const light = new THREE.MeshBasicMaterial({ color: 0x000000 })
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.64, 0.74, 8, 0.15), materials.shell)
  const visor = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.54, 0.12, 8, 0.055), materials.dark)
  visor.position.z = 0.35
  head.add(body, visor)
  for (let index = 0; index < 5; index++) {
    const vent = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.022, 0.03, 2, 0.01), materials.dark)
    vent.position.set(0, -0.14 + index * 0.07, -0.366)
    head.add(vent)
  }
  const eyes = createFace(face, materials, light)
  eyes.position.z = face === "slit" ? 0.4 : 0.5
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createHalo(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  )
  halo.position.z = FRONT + 0.12
  // Le halo n'existe que vu de face : de dos, la tête cache son regard.
  let glow = 0
  const forward = new THREE.Vector3()
  const toViewer = new THREE.Vector3()
  halo.onBeforeRender = (_renderer, _scene, camera) => {
    head.getWorldDirection(forward)
    toViewer.setFromMatrixPosition(camera.matrixWorld).sub(halo.getWorldPosition(new THREE.Vector3())).normalize()
    halo.material.opacity = glow * smoothFacing(forward.dot(toViewer))
  }
  halo.scale.setScalar(face === "slit" ? 1.5 : 1.25)
  const beam = createBeam()
  beam.mesh.position.z = FRONT
  const spot = new THREE.SpotLight(WARM, 0, 12, Math.atan(BEAM_SPREAD), 0.7, 1.2)
  spot.position.set(0, 0, FRONT) // une SpotLight naît en y = 1
  spot.target.position.z = 2
  head.add(eyes, halo, beam.mesh, spot, spot.target)
  yoke.add(head)
  root.add(turret, lower, upper, ...joints, yoke)

  const wrist = new THREE.Vector3()
  const aim = (object: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3) => {
    object.position.copy(from)
    object.lookAt(to)
  }

  /** Place le bras. eye : lumière du regard, beam : lumière projetée, de 0 à 1. */
  const pose = ({ head: at, look }: Pose, eye: number, power: number) => {
    const yaw = Math.atan2(look.x - at.x, look.z - at.z)
    const level = Math.hypot(look.x - at.x, look.z - at.z)
    yoke.position.copy(at)
    yoke.rotation.y = yaw
    head.rotation.x = Math.atan2(at.y - look.y, level)
    wrist.copy(at).y += 0.6
    const elbow = solveElbow(shoulder, wrist, reach, reach)
    aim(lower, shoulder, elbow)
    aim(upper, elbow, wrist)
    turret.rotation.y = Math.atan2(wrist.x - shoulder.x, wrist.z - shoulder.z)
    joints.forEach((joint, index) => {
      joint.position.copy([shoulder, elbow, wrist][index])
      joint.rotation.y = turret.rotation.y
    })
    light.color.copy(WARM).multiplyScalar(0.02 + eye * 2.4)
    glow = eye
    beam.material.uniforms.power.value = power * 0.2
    beam.mesh.visible = power > 0.01
    const length = Math.max(0.1, at.distanceTo(look) - FRONT)
    spot.intensity = power * EXPOSURE * length ** spot.decay // même éclairement à toute distance
    beam.mesh.scale.set(length * BEAM_SPREAD, length * BEAM_SPREAD, length).multiplyScalar(BEAM_OVERSHOOT)
  }

  return { root, pose }
}
export type Agent = ReturnType<typeof createAgent>
