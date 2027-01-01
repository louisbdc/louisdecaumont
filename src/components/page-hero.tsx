import type { ReactNode } from "react"
import Image from "next/image"
import { Breadcrumb, type BreadcrumbItem } from "@/components/breadcrumb"
import type { Locale } from "@/i18n/config"

export { buttonClass } from "@/components/button-class"

export type HeroImage =
  | "architecte"
  | "blog"
  | "configurateur"
  | "contact"
  | "enceinte-ouverte"
  | "freelance"
  | "immobilier"
  | "villa-jardin"
  | "maison-3d"
  | "objets-3d"
  | "projets"
  | "villa-jour"
  | "villa-hauteur"

/** Tête de page : un rendu pleine largeur (blender/images.py ou maquette de maison), le titre posé dessus. */
export function PageHero({
  image,
  visual,
  title,
  spacious = false,
  compact = false,
  breadcrumb,
  locale,
  children,
}: {
  readonly image?: HeroImage
  /** Remplace l'image, par exemple par un objet 3D. */
  readonly visual?: ReactNode
  readonly title: ReactNode
  /** Sur mobile, laisse la place de l'objet 3D au-dessus du titre. */
  readonly spacious?: boolean
  /** Tête réduite : le contenu de la page est visible dès l'arrivée. */
  readonly compact?: boolean
  readonly breadcrumb: readonly BreadcrumbItem[]
  readonly locale?: Locale
  readonly children?: ReactNode
}) {
  return (
    <header
      className={`relative isolate flex items-end overflow-hidden ${compact ? "min-h-[42svh] md:min-h-[50svh]" : "min-h-[80svh] md:min-h-[88svh]"}`}
    >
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
      {compact && <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/80 via-background/65 via-45% to-transparent to-80%" />}
      <div className={`mx-auto w-full max-w-7xl px-6 ${compact ? "pt-24 pb-10 md:pb-14" : `pb-14 md:pt-32 md:pb-20 ${spacious ? "pt-[44svh]" : "pt-32"}`}`}>
        <Breadcrumb items={breadcrumb} locale={locale} />
        <h1 className="titre-page max-w-4xl break-words hyphens-auto [hyphenate-limit-chars:15_6_6] sm:max-w-5xl sm:hyphens-manual">{title}</h1>
        {children && <div className="mt-7 max-w-xl text-lg leading-relaxed text-foreground/85 sm:text-xl sm:leading-relaxed">{children}</div>}
      </div>
    </header>
  )
}
