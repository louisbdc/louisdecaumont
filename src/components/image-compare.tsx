"use client"

import { useState } from "react"
import Image from "next/image"

interface View {
  readonly src: string
  readonly alt: string
  readonly label: string
}

const labelClass = "absolute bottom-4 rounded-md bg-black/70 px-3 py-1.5 text-white"

/** Deux vues superposées ; le curseur couvre toute l'image, au doigt, à la souris ou au clavier. */
export function ImageCompare({
  before,
  after,
  label,
  sizes = "(max-width: 1280px) 100vw, 1232px",
}: {
  readonly before: View
  readonly after: View
  readonly label: string
  readonly sizes?: string
}) {
  const [position, setPosition] = useState(50)

  return (
    <div className="relative aspect-[16/10] touch-pan-y overflow-hidden rounded-xl bg-card has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring">
      <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" />
      <Image
        src={before.src}
        alt={before.alt}
        fill
        sizes={sizes}
        className="object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <span className={`${labelClass} left-4`}>{before.label}</span>
      <span className={`${labelClass} right-4`}>{after.label}</span>
      <span aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 h-14 w-8 -translate-1/2 rounded-full bg-white shadow-[0_2px_12px_rgb(0_0_0/0.4)]" />
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={label}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}
