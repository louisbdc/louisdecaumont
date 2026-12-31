import * as THREE from "three"
import { createStudio, disposeMeshes, loadDevices } from "@/lib/device-scene"

const LID_ANGLE = 0.97 // part de l'animation d'ouverture : presque tout ouvert
const CENTER = 0.66 // place du Mac dans la largeur : le texte occupe la gauche
const TURNING_WIDTH = 5.4 // largeur balayée par un tour complet, perspective comprise
const REST = 0.22 // part du trajet où le Mac reste de face, avant et après chaque tour

/** Halo au sol : la lumière du Mac dans la pièce noire, peinte une fois. */
function createFloorLight() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const context = canvas.getContext("2d")
  if (context) {
    context.filter = "blur(34px)"
    context.fillStyle = "rgba(255, 255, 255, 0.2)"
    context.fillRect(84, 84, 88, 96)
  }
  const light = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 7),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, toneMapped: false }),
  )
  light.rotation.x = -Math.PI / 2
  light.position.y = -0.03
  return light
}

/** Le Mac de la section projets : fond transparent, un tour complet à chaque changement de projet. */
export async function createShowcase(canvas: HTMLCanvasElement, images: readonly string[]) {
  const loader = new THREE.TextureLoader()
  const [gltf, ...textures] = await Promise.all([loadDevices(), ...images.map((src) => loader.loadAsync(src))])
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.debug.checkShaderErrors = false // la vérification bloque la page
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1

  const scene = new THREE.Scene()
  const studio = createStudio(renderer)
  scene.environment = studio.texture
  scene.environmentIntensity = 1.05
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.25))
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50)

  const mac = gltf.scene
  mac.getObjectByName("Telephone")?.removeFromParent()
  const mixer = new THREE.AnimationMixer(mac)
  mixer.clipAction(gltf.animations[0]).play()
  mixer.setTime(gltf.animations[0].duration * LID_ANGLE)
  const pivot = new THREE.Group()
  mac.position.z = 0.35 // le capot penche vers l'arrière : on tourne autour du milieu de l'ensemble
  pivot.add(mac)
  scene.add(pivot)

  pivot.add(createFloorLight())

  const screen = mac.getObjectByName("Ecran")
  if (!(screen instanceof THREE.Mesh)) throw new Error("Modèle 3D incomplet")
  for (const texture of textures) {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.flipY = false // convention glTF
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
  }
  const uniforms = { image: { value: textures[0] } }
  screen.material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D image; varying vec2 vUv;
      void main() { gl_FragColor = texture2D(image, vUv);
        #include <colorspace_fragment>
      }`,
  })

  const resize = (w: number, h: number) => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.setViewOffset(w, h, w * (0.5 - CENTER), 0, w, h)
    const distance = Math.max(4, TURNING_WIDTH / (2 * (1 - CENTER)) / camera.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(13))
    camera.position.set(0, 0.85 + distance * 0.24, distance)
    camera.lookAt(0, 0.8, 0)
    camera.updateProjectionMatrix()
  }

  /** position : rang du projet lu, décimales comprises. Entre deux projets, le Mac fait un tour complet ;
      l'écran change pendant qu'il est de dos. */
  const render = (position: number) => {
    const index = Math.floor(position)
    const t = Math.min(1, Math.max(0, (position - index - REST) / (1 - 2 * REST)))
    const turn = t * t * (3 - 2 * t)
    uniforms.image.value = textures[Math.min(textures.length - 1, index + (turn >= 0.5 ? 1 : 0))]
    pivot.rotation.y = -0.2 + turn * Math.PI * 2
    scene.environmentRotation.y = Math.sin(turn * Math.PI) * 0.5 // une bande de lumière passe sur le capot vu de dos
    renderer.render(scene, camera)
  }

  const dispose = () => {
    disposeMeshes(scene)
    for (const texture of textures) texture.dispose()
    studio.dispose()
    renderer.dispose()
  }

  await renderer.compileAsync(scene, camera) // hors du fil principal, avant la première image
  return { resize, render, dispose }
}
