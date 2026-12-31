import * as THREE from "three"
import { loadDevices, standUp } from "@/lib/device-scene"
import type { VignetteScene } from "@/lib/vignette-scenes"

const PHOTO_URL = "/portrait-ecran.webp"
const SCREEN_NAME = "EcranTelephone"

/** La dalle est modélisée à plat : la photo est projetée du haut (z minimal) vers le bas. */
function projectPhoto({ geometry }: THREE.Mesh) {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox ?? new THREE.Box3()
  const positions = geometry.getAttribute("position")
  const uv = Array.from({ length: positions.count }, (_, index) => [
    (positions.getX(index) - min.x) / (max.x - min.x),
    1 - (positions.getZ(index) - min.z) / (max.z - min.z),
  ]).flat()
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
}

async function loadPhone() {
  const [{ scene }, map] = await Promise.all([loadDevices(), new THREE.TextureLoader().loadAsync(PHOTO_URL)])
  const phone = scene.getObjectByName("Telephone")
  const screen = phone?.getObjectByName(SCREEN_NAME)
  if (!phone || !(screen instanceof THREE.Mesh)) throw new Error("Modèle du téléphone absent")
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  projectPhoto(screen)
  screen.material = new THREE.MeshBasicMaterial({ map, toneMapped: false }) // les couleurs de la photo restent exactes
  phone.removeFromParent()
  return standUp(phone)
}

/** La photo de Louis sur l'écran d'un iPhone, qui s'incline avec le défilement et la souris. */
export function phonePortrait(): VignetteScene {
  const root = new THREE.Group()
  return {
    root,
    size: [0.98, 1.64],
    yaw: 0,
    transparent: true,
    loaded: loadPhone().then((phone) => { root.add(phone) }),
    update: ({ rise, pointer }) => {
      root.rotation.set(rise * 0.3, -0.42 + rise * 0.55 + pointer.x * 0.14, 0.05)
    },
  }
}
