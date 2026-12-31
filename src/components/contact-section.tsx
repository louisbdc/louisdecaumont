import Image from "next/image"
import Link from "next/link"
import { buttonClass } from "@/components/page-hero"

export function ContactSection() {
  return (
    <section id="contact" className="relative isolate flex min-h-[90svh] items-end overflow-hidden md:items-center">
      <Image src="/rendus/contact.webp" alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_50%]" />
      <div className="voile absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-7xl px-6 py-20">
        <h2 className="titre-page max-w-3xl">Un projet à me confier ?</h2>
        <p className="mt-7 max-w-md text-xl leading-relaxed text-foreground/85">
          Racontez-moi ce que vous voulez faire, même si ce n&apos;est pas encore clair. Je réponds sous 48 h.
        </p>
        <Link href="/contact" className={`mt-9 ${buttonClass}`}>
          Me décrire votre projet
        </Link>
      </div>
    </section>
  )
}
