"use client"

import { useEffect, useRef } from "react"
import { mountScrollScene } from "@/lib/scroll-scene"

const SHOWCASE_QUERY = "(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)"
const FOLLOW_SPEED = 7 // rattrapage du défilement, par seconde

/** Sur grand écran, les captures défilent dans un Mac 3D ; sinon les cartes gardent leur image. */
export function ProjectShowcase({ images, children }: Readonly<{ images: readonly string[]; children: React.ReactNode }>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    return mountScrollScene({
      root,
      canvas,
      query: SHOWCASE_QUERY,
      load: async () => {
        const { createShowcase } = await import("@/lib/showcase-scene")
        const scene = await createShowcase(canvas, images)
        const items = Array.from(root.querySelectorAll("li"))
        // Rang du projet au milieu de la fenêtre, décimales comprises.
        const readPosition = () => {
          const first = items[0].getBoundingClientRect()
          const raw = (window.innerHeight / 2 - first.top) / first.height - 0.5
          return Math.min(items.length - 1, Math.max(0, raw))
        }
        let position = readPosition()
        return {
          ...scene,
          render: (delta) => {
            position += (readPosition() - position) * (1 - Math.exp(-FOLLOW_SPEED * delta))
            scene.render(position)
          },
        }
      },
    })
  }, [images])

  return (
    <div ref={rootRef} className="showcase">
      <div className="showcase-stage" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
      {children}
    </div>
  )
}
