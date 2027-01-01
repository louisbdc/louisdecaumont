"use client"

import { useState } from "react"
import Image from "next/image"

interface Option {
  readonly src: string
  readonly alt: string
  readonly label: string
}

/** Un petit configurateur : chaque choix montre la même vue avec une autre matière. */
export function ImagePicker({ legend, options, sizes = "(max-width: 1280px) 100vw, 1232px" }: { readonly legend: string; readonly options: readonly Option[]; readonly sizes?: string }) {
  const [selected, setSelected] = useState(0)

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-card">
        {options.map((option, index) => (
          <Image
            key={option.src}
            src={option.src}
            alt={option.alt}
            aria-hidden={index !== selected}
            fill
            sizes={sizes}
            className={`object-cover transition-opacity duration-300 motion-reduce:transition-none ${index === selected ? "" : "opacity-0"}`}
          />
        ))}
      </div>
      <fieldset className="mt-6">
        <legend className="mb-3 text-lg text-foreground/80">{legend}</legend>
        <div className="flex flex-wrap gap-3">
          {options.map((option, index) => (
            <label
              key={option.src}
              className="flex min-h-12 cursor-pointer items-center rounded-lg bg-card px-6 text-lg has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name={legend}
                checked={index === selected}
                onChange={() => setSelected(index)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
