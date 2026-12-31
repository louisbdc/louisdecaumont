declare global {
  interface Window {
    fastGraphics?: boolean
  }
}

/** Doit tenir seule : son texte est aussi envoyé dans la page (voir plainIntroScript). */
function detect() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true })
  if (!gl) return false
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
}

/** Faux si la 3D serait calculée sans carte graphique : elle figerait la page, on garde alors la version simple. */
export function hasFastGraphics() {
  window.fastGraphics ??= detect()
  return window.fastGraphics
}

/** Replie l'intro dès la lecture du HTML : attendre React ferait remonter toute la page d'un coup. */
export const plainIntroScript = `window.fastGraphics=(${detect.toString()})();if(!window.fastGraphics)document.querySelector(".mac-intro").dataset.phase="off"`
