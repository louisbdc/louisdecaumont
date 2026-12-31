import Link from "next/link"
import { buttonClass } from "@/components/page-hero"
import { Portrait } from "@/components/portrait"

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-32 pb-20 md:grid-cols-[1fr_340px] md:gap-12 lg:grid-cols-[1fr_440px] md:pt-44 md:pb-28">
      <div>
        <h1 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-7xl">
          Louis de Caumont, développeur web et mobile à Lyon
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-foreground/80">
          Je construis des sites, des boutiques et des applications, pour des clients et pour moi.
          Ici, je raconte pourquoi chacun existe et ce qu&apos;il a fallu résoudre.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/projets"
            className={buttonClass}
          >
            Voir mes projets
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center text-lg font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
          >
            Me contacter
          </Link>
        </div>
      </div>
      <Portrait className="w-full max-w-72 md:max-w-none" />
    </section>
  )
}
