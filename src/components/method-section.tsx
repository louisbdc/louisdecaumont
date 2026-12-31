"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import type { TIMELINE as Timeline } from "@/lib/agent-scene"
import { buttonClass } from "@/components/button-class"
import { mountScrollScene } from "@/lib/scroll-scene"

// Même condition que le bloc « Trois relecteurs » de globals.css.
const LENS_QUERY = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 560px)"
const FOLLOW_SPEED = 8 // rattrapage du défilement, par seconde
const LINE_GAP = 24 // espace entre le trait et le texte, en pixels

/** 0 avant `from`, 1 au milieu, 0 après `to`, avec des fondus de `fade`. */
function window01(t: number, from: number, to: number, fade = 0.035) {
  return Math.max(0, Math.min(1, (t - from) / fade, (to - t) / fade))
}

interface MethodText {
  readonly methodTitle: string
  readonly methodText: string
  readonly methodEnd: string
  readonly methodButton: string
}

export function MethodSection({
  text,
  reviewers,
  href,
}: {
  readonly text: MethodText
  readonly reviewers: readonly { readonly title: string; readonly text: string }[]
  readonly href: string
}) {
  const rootRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const find = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-part="${name}"]`))
    const [title] = find("title")
    const [intro] = find("intro")
    const [end] = find("end")
    const cards = find("card")
    const lines = find("line")

    const setPart = (part: HTMLElement, opacity: number) => {
      part.style.opacity = String(opacity)
      // Invisible mais atteignable au clavier : le focus fait défiler jusqu'au texte.
      part.style.pointerEvents = opacity > 0.1 ? "auto" : "none"
    }
    const placeTexts = (t: number, timeline: typeof Timeline, spots: readonly { x: number; y: number }[]) => {
      setPart(title, t < 0.02 ? 1 : window01(t, -1, 0.1))
      title.style.scale = String(1 + Math.max(0, 0.1 - t) * 1.2)
      setPart(intro, window01(t, 0.26, 0.4))
      const ending = window01(t, timeline.allOn + 0.03, 2, 0.05)
      setPart(end, ending)
      root.style.setProperty("--ending", String(ending))
      const wide = window.innerWidth >= 768
      cards.forEach((card, index) => {
        const start = timeline.turns[index]
        const visible = window01(t, start, start + 0.16)
        setPart(card, visible)
        const line = lines[index]
        setPart(line, wide ? visible : 0)
        if (!wide || visible === 0) return
        // Un trait relie la ligne de code corrigée à son texte.
        const { x, y } = spots[index]
        const box = card.getBoundingClientRect()
        const onRight = box.left > x
        const edge = onRight ? box.left - LINE_GAP : box.right + LINE_GAP
        line.style.left = `${Math.min(x, edge)}px`
        line.style.width = `${Math.abs(edge - x)}px`
        line.style.top = `${y}px`
        line.style.transformOrigin = onRight ? "left" : "right"
        line.style.scale = `${visible} 1`
        card.style.top = `${y}px`
      })
    }

    const unmount = mountScrollScene({
      root,
      canvas,
      query: LENS_QUERY,
      load: async () => {
        const { createAgentScene, TIMELINE } = await import("@/lib/agent-scene")
        const scene = await createAgentScene(canvas)
        const readScroll = () => {
          const { top, height } = root.getBoundingClientRect()
          return Math.min(1, Math.max(0, -top / (height - canvas.clientHeight)))
        }
        let progress = readScroll()
        return {
          resize: scene.resize,
          render: (delta) => {
            progress += (readScroll() - progress) * (1 - Math.exp(-FOLLOW_SPEED * delta))
            placeTexts(progress, TIMELINE, scene.render(progress))
          },
          dispose: () => {
            scene.dispose()
            for (const part of [title, intro, end, ...cards, ...lines]) part.removeAttribute("style")
          },
        }
      },
    })

    // Au clavier, le lien n'est visible qu'à la fin : on y va. Pas à la souris : la page bougerait sous le clic, qui serait perdu.
    const reveal = ({ target }: FocusEvent) => {
      if (root.dataset.mode !== "3d" || !(target as Element).matches(":focus-visible")) return
      window.scrollTo({ top: root.offsetTop + root.offsetHeight - canvas.clientHeight, behavior: "instant" })
    }
    root.addEventListener("focusin", reveal)
    return () => {
      root.removeEventListener("focusin", reveal)
      unmount()
    }
  }, [])

  return (
    <section ref={rootRef} className="lenses">
      <div className="lenses-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <h2 data-part="title" className="lenses-title titre-section">
          {text.methodTitle}
        </h2>
        <p data-part="intro" className="lenses-intro text-xl leading-relaxed text-foreground/90 sm:text-2xl sm:leading-relaxed">
          {text.methodText}
        </p>
        <ul className="lenses-cards">
          {reviewers.map((reviewer) => (
            <li key={reviewer.title} data-part="card">
              <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">{reviewer.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">{reviewer.text}</p>
            </li>
          ))}
        </ul>
        {reviewers.map((reviewer) => (
          <span key={reviewer.title} data-part="line" aria-hidden="true" className="lenses-line" />
        ))}
        <div data-part="end" className="lenses-end">
          <p className="text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
            {text.methodEnd}
          </p>
          <Link
            href={href}
            className={`mt-7 ${buttonClass}`}
          >
            {text.methodButton}
          </Link>
        </div>
      </div>
    </section>
  )
}
