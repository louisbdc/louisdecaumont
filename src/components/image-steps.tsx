"use client"

import { useState } from "react"

interface Step {
  readonly src: string
  /** Nom de l'étape ; absent quand le curseur joue un mouvement continu. */
  readonly label?: string
}

interface ImageStepsProps {
  readonly steps: readonly Step[]
  readonly label: string
  readonly alt: string
  /** Étape affichée à l'arrivée : une vue déjà avancée donne envie de bouger le curseur. */
  readonly start?: number
}

/** Un curseur qui fait avancer une suite d'images : un démontage, un chantier. */
export function ImageSteps({ steps, label, alt, start = 0 }: ImageStepsProps) {
  const [index, setIndex] = useState(start)
  const current = steps[index]

  return (
    <div>
      <div role="img" aria-label={current.label ? `${alt} ${current.label}` : alt} className="relative aspect-[16/10] overflow-hidden rounded-xl bg-card">
        {steps.map(({ src }, position) => (
          // Images déjà réduites et toutes chargées ensemble : l'optimiseur de Next n'apporterait que des requêtes.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            width={1200}
            height={750}
            className={`absolute inset-0 size-full object-cover ${position === index ? "" : "invisible"}`}
          />
        ))}
      </div>
      <label className="mt-5 block">
        <span className="flex flex-wrap items-baseline justify-between gap-x-6 text-lg text-foreground/80">
          {label}
          {current.label && <span className="font-semibold text-foreground">{current.label}</span>}
        </span>
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-label={label}
          aria-valuetext={current.label}
          className="curseur mt-1 h-11 w-full cursor-pointer"
        />
      </label>
    </div>
  )
}
