import Link from "next/link"
import { buttonClass } from "@/components/page-hero"

export function BlogArticleCTA() {
  return (
    <div
      className="mt-16 rounded-2xl bg-card p-8"
    >
      <h2 className="text-xl font-bold text-foreground sm:text-2xl">
        Un projet en tête ?
      </h2>
      <p className="mt-2 text-muted-foreground">
        Je conçois des sites sur mesure en Next.js, optimisés pour convertir et
        performer.
      </p>
      <Link
        href="/contact"
        className={`mt-7 ${buttonClass}`}
      >
        Discutons de votre projet
      </Link>
    </div>
  )
}
