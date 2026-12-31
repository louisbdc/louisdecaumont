"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { hasFastGraphics } from "@/lib/fast-graphics"
import type { VignetteName } from "@/lib/vignette-scenes"
import type { getStage } from "@/lib/vignette-stage"

type Stage = ReturnType<typeof getStage>

/** Branche un canvas sur le moteur 3D partagé, chargé à l'approche de l'écran. */
function useVignette(name: VignetteName): { readonly ref: RefObject<HTMLCanvasElement | null>; readonly act: () => void } {
  const ref = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let cancelled = false
    const approach = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      approach.disconnect()
      if (!hasFastGraphics()) {
        canvas.hidden = true
        return
      }
      import("@/lib/vignette-stage")
        .then(async ({ getStage, pause }) => {
          if (cancelled) return
          getStage()
          await pause()
          if (cancelled) return
          const stage = getStage()
          stage.add(canvas, name)
          stageRef.current = stage
        })
        .catch((error: unknown) => {
          console.error("Objet 3D indisponible, texte seul", error)
          canvas.hidden = true
        })
    }, { rootMargin: "60% 0px" })
    approach.observe(canvas)
    return () => {
      cancelled = true
      approach.disconnect()
      stageRef.current?.remove(canvas)
      stageRef.current = null
    }
  }, [name])

  return { ref, act: () => { if (ref.current) stageRef.current?.act(ref.current) } }
}

/** Un petit objet 3D décoratif : le texte voisin dit la même chose. */
export function Vignette({ name, className = "" }: { readonly name: VignetteName; readonly className?: string }) {
  const { ref } = useVignette(name)
  return <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />
}

const actionClass =
  "min-h-12 rounded-lg px-6 text-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

/** Rien n'annonce que le bouton répond : c'est une surprise pour qui appuie. */
export function ReleaseVignette({
  label = "Appuyer sur le bouton de mise en ligne",
  className = "",
}: {
  readonly label?: string
  readonly className?: string
}) {
  const { ref, act } = useVignette("release")
  return (
    <button
      type="button"
      onClick={act}
      aria-label={label}
      className="block w-full rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
    >
      <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />
    </button>
  )
}

/** Chaque cas donne un coup de marteau et affiche ce qui est vérifié. */
export function HammerVignette({
  cases,
  hint,
}: {
  readonly cases: readonly { readonly label: string; readonly text: string }[]
  readonly hint: string
}) {
  const { ref, act } = useVignette("hammer")
  const [selected, setSelected] = useState<number | null>(null)
  return (
    <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
      <canvas ref={ref} aria-hidden="true" className="block aspect-[5/4] w-full" />
      <div>
        <div className="flex flex-wrap gap-3">
          {cases.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => {
                act()
                setSelected(index)
              }}
              className={`${actionClass} bg-card hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground`}
            >
              {label}
            </button>
          ))}
        </div>
        <p role="status" className="mt-6 min-h-24 max-w-lg text-lg leading-relaxed text-foreground/80">
          {selected === null ? hint : cases[selected].text}
        </p>
      </div>
    </div>
  )
}
