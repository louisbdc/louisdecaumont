import type { ReactNode } from "react"
import Image from "next/image"
import { Breadcrumb, type BreadcrumbItem } from "@/components/breadcrumb"

export const buttonClass =
  "inline-flex min-h-16 items-center justify-center rounded-xl bg-primary px-10 text-xl font-semibold text-primary-foreground transition-colors hover:bg-primary/85 sm:min-h-[4.5rem] sm:px-12 sm:text-2xl"

export type HeroImage =
  | "architecte"
  | "blog"
  | "configurateur"
  | "contact"
  | "freelance"
  | "immobilier"
  | "maison-3d"
  | "objets-3d"
  | "projets"

/** Tête de page : un rendu pleine largeur (blender/images.py ou maquette de maison), le titre posé dessus. */
export function PageHero({
  image,
  visual,
  title,
  spacious = false,
  breadcrumb,
  children,
}: {
  readonly image?: HeroImage
  /** Remplace l'image, par exemple par un objet 3D. */
  readonly visual?: ReactNode
  readonly title: ReactNode
  /** Sur mobile, laisse la place de l'objet 3D au-dessus du titre. */
  readonly spacious?: boolean
  readonly breadcrumb: readonly BreadcrumbItem[]
  readonly children?: ReactNode
}) {
  return (
    <header className="relative isolate flex min-h-[80svh] items-end overflow-hidden md:min-h-[88svh]">
      {visual}
      {image && (
        <Image
          src={`/rendus/${image}.webp`}
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-[78%_50%]"
        />
      )}
      <div className="voile absolute inset-0 -z-10" />
      <div className={`mx-auto w-full max-w-7xl px-6 pb-14 md:pt-32 md:pb-20 ${spacious ? "pt-[44svh]" : "pt-32"}`}>
        <Breadcrumb items={breadcrumb} />
        <h1 className="titre-page max-w-4xl">{title}</h1>
        {children && <div className="mt-7 max-w-xl text-lg leading-relaxed text-foreground/85 sm:text-xl sm:leading-relaxed">{children}</div>}
      </div>
    </header>
  )
}
