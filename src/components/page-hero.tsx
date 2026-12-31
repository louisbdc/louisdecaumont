import type { ReactNode } from "react"
import Image from "next/image"
import { Breadcrumb, type BreadcrumbItem } from "@/components/breadcrumb"

export const buttonClass =
  "inline-flex min-h-14 items-center justify-center rounded-lg bg-primary px-8 text-lg font-medium text-primary-foreground transition-colors hover:bg-primary/85"

export type HeroImage =
  | "architecte"
  | "blog"
  | "configurateur"
  | "contact"
  | "freelance"
  | "immobilier"
  | "maison-3d"
  | "methode"
  | "projets"

/** Tête de page : un rendu pleine largeur (blender/images.py ou maquette de maison), le titre posé dessus. */
export function PageHero({
  image,
  title,
  breadcrumb,
  children,
}: {
  readonly image: HeroImage
  readonly title: string
  readonly breadcrumb: readonly BreadcrumbItem[]
  readonly children?: ReactNode
}) {
  return (
    <header className="relative isolate flex min-h-[80svh] items-end overflow-hidden md:min-h-[88svh]">
      <Image
        src={`/rendus/${image}.webp`}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover object-[78%_50%]"
      />
      <div className="voile absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-7xl px-6 pt-32 pb-14 md:pb-20">
        <Breadcrumb items={breadcrumb} />
        <h1 className="titre-page max-w-4xl">{title}</h1>
        {children && <div className="mt-7 max-w-xl text-lg leading-relaxed text-foreground/85 sm:text-xl sm:leading-relaxed">{children}</div>}
      </div>
    </header>
  )
}
