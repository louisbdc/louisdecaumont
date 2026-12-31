import { hasFastGraphics } from "@/lib/fast-graphics"

export interface ScrollScene {
  readonly resize: (width: number, height: number) => void
  readonly render: (delta: number) => void
  readonly dispose: () => void
}

interface Options {
  readonly root: HTMLElement
  readonly canvas: HTMLCanvasElement
  readonly query: string
  /** Chargée seulement à l'approche de la section. */
  readonly load: () => Promise<ScrollScene>
}

/**
 * Fait vivre une scène 3D dans une section : data-mode="3d" quand elle est prête, "cards" si elle échoue
 * (la section garde alors sa mise en page simple). Renvoie la fonction de démontage.
 */
export function mountScrollScene({ root, canvas, query, load }: Options): () => void {
  const media = window.matchMedia(query)
  if (media.matches && !hasFastGraphics()) {
    root.dataset.mode = "cards"
    return () => {
      delete root.dataset.mode
    }
  }

  const play = () => {
    let cancelled = false
    let frame = 0
    let release = () => {}

    const start = async () => {
      const scene = await load()
      if (cancelled) return scene.dispose()

      root.dataset.mode = "3d"
      const resize = () => scene.resize(canvas.clientWidth, canvas.clientHeight)
      const sizes = new ResizeObserver(resize)
      resize()
      sizes.observe(canvas)

      let last = performance.now()
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        const delta = Math.min(0.1, Math.max(0, (now - last) / 1000))
        last = now
        scene.render(delta)
      }
      // Rien n'est dessiné quand la section est hors de la fenêtre.
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame)
        if (entry.isIntersecting) frame = requestAnimationFrame(tick)
      })
      visibility.observe(root)
      release = () => {
        sizes.disconnect()
        visibility.disconnect()
        scene.dispose()
      }
    }

    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        approach.disconnect()
        start().catch((error: unknown) => {
          console.error("Scène 3D indisponible, section affichée simplement", error)
          if (!cancelled) root.dataset.mode = "cards"
        })
      },
      { rootMargin: "100% 0px" },
    )
    approach.observe(root)

    return () => {
      cancelled = true
      approach.disconnect()
      cancelAnimationFrame(frame)
      release()
      delete root.dataset.mode
    }
  }

  let stop = () => {}
  const restart = () => {
    stop()
    stop = media.matches ? play() : () => {}
  }
  restart()
  const onContextLost = () => {
    stop()
    stop = () => {}
    root.dataset.mode = "cards"
  }
  canvas.addEventListener("webglcontextlost", onContextLost)
  media.addEventListener("change", restart)
  return () => {
    canvas.removeEventListener("webglcontextlost", onContextLost)
    stop()
    media.removeEventListener("change", restart)
  }
}
