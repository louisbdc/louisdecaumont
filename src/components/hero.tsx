import Image from "next/image"
import Link from "next/link"

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-32 pb-20 md:grid-cols-[1fr_300px] md:gap-16 md:pt-44 md:pb-28">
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
            className="inline-flex min-h-14 items-center rounded-lg bg-primary px-8 text-lg font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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
      <Image
        src="/louis-de-caumont-2026.webp"
        alt="Louis de Caumont"
        width={280}
        height={327}
        preload
        className="w-44 rounded-lg md:w-full"
      />
    </section>
  )
}
