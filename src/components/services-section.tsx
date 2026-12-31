import Link from "next/link"

const services = [
  { href: "/creation-site-internet-lyon", title: "Création de site internet à Lyon" },
  { href: "/modelisation-3d", title: "Modélisation et animation 3D" },
  { href: "/modelisation-3d-maison", title: "Modélisation 3D de maison" },
  { href: "/visite-virtuelle-immobilier", title: "Visite virtuelle immobilière" },
  { href: "/site-internet-architecte", title: "Site internet pour architecte" },
  { href: "/configurateur-3d", title: "Configurateur 3D" },
] as const

export function ServicesSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-28 sm:py-36">
      <h2 className="titre-section max-w-4xl">Ce que je peux construire pour vous</h2>
      <ul className="mt-14 space-y-7">
        {services.map(({ href, title }) => (
          <li key={href}>
            <Link href={href} className="text-3xl font-semibold tracking-tight underline-offset-8 hover:underline sm:text-5xl">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
