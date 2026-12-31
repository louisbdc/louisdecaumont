const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i

let known: boolean | undefined

function detect() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true })
  if (!gl) return false
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return !SOFTWARE_RENDERER.test(name)
}

/** Faux si la 3D serait calculée sans carte graphique : elle figerait la page, on garde alors la version simple. */
export function hasFastGraphics() {
  known ??= detect()
  return known
}
