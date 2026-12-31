import Link from "next/link"

const services = [
  { href: "/creation-site-internet-lyon", title: "Création de site internet à Lyon", text: "Site vitrine, boutique ou refonte, avec les prix affichés." },
  { href: "/modelisation-3d-maison", title: "Modélisation 3D de maison", text: "Votre maison et son terrain, à explorer avant de décider des travaux." },
  { href: "/visite-virtuelle-immobilier", title: "Visite virtuelle immobilière", text: "Pour vendre un bien en montrant aussi ce qu'il peut devenir." },
  { href: "/site-internet-architecte", title: "Site internet pour architecte", text: "Vos projets en grand, et le prochain en maquette." },
  { href: "/configurateur-3d", title: "Configurateur 3D", text: "Vos clients choisissent la matière et voient le résultat." },
] as const

export function ServicesSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-28 sm:py-36">
      <h2 className="titre-section max-w-4xl">Ce que je peux construire pour vous</h2>
      <ul className="mt-14 space-y-10">
        {services.map(({ href, title, text }) => (
          <li key={href}>
            <Link href={href} className="group grid gap-x-14 gap-y-2 md:grid-cols-[1.2fr_1fr] md:items-baseline">
              <span className="text-3xl font-semibold tracking-tight underline-offset-8 group-hover:underline sm:text-4xl">{title}</span>
              <span className="text-lg leading-relaxed text-foreground/80">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
