import Link from "next/link"
import { PageHero } from "@/components/page-hero"
import { pageMetadata } from "@/i18n/metadata"
import { SERVICE_KEYS } from "@/i18n/menus"
import { getPaths, requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import { getServiceContent } from "@/lib/service-content"

const { services } = getUi("fr")

/** Ce que chaque service apporte, en une phrase. */
const SUMMARIES: Readonly<Record<(typeof SERVICE_KEYS)[number], string>> = {
  "creation-site-internet-lyon": "Un site vitrine de 5 à 15 pages, à partir de 3 000 €.",
  "services/refonte-site-internet": "Un site reconstruit, avec chaque ancienne adresse redirigée.",
  "services/developpeur-shopify": "Une boutique dessinée pour votre marque, avec le paiement de Shopify.",
  "services/application-web-sur-mesure": "Un outil métier, un MVP ou un SaaS, dans le navigateur.",
  "services/application-mobile": "Une application pour iPhone et Android, jusqu'à sa publication.",
  "modelisation-3d": "Un produit, un mécanisme ou une idée, modélisés et animés.",
  "services/site-web-3d": "Un site où la 3D répond au défilement et au doigt.",
  "configurateur-3d": "Vos clients choisissent les options et voient le résultat.",
  "modelisation-3d-maison": "Une maison et son terrain, à explorer avec un lien.",
  "visite-virtuelle-immobilier": "Un bien montré tel qu'il est, et tel qu'il pourrait être.",
  "site-internet-architecte": "Vos projets en grand, et des maquettes dans lesquelles on entre.",
}

const mainKeys: readonly string[] = SERVICE_KEYS

/** Les pages plus ciblées : un métier ou un besoin précis. */
const otherPages = [...getPaths("fr").keys()].flatMap((key) => {
  const page = key.startsWith("services/") && !mainKeys.includes(key) ? getServiceContent("fr", key) : null
  return page ? [page] : []
})

export const metadata = pageMetadata({
  locale: "fr",
  key: "services",
  title: "Services : sites, applications et 3D | Louis de Caumont",
  description:
    "Création et refonte de site, boutique Shopify, application web et mobile, modélisation 3D : tous les services d'un développeur freelance à Lyon.",
})

export default function ServicesPage() {
  return (
    <>
      <PageHero compact image="projets" title="Sites, applications et 3D" breadcrumb={[{ label: "Services" }]}>
        <p>Chaque page dit ce qui est compris, combien ça coûte et ce que j&apos;ai déjà fait dans ce domaine.</p>
      </PageHero>
      <ul className="mx-auto grid max-w-7xl gap-x-14 gap-y-12 px-6 py-24 sm:py-32 md:grid-cols-2">
        {SERVICE_KEYS.map((key) => (
          <li key={key}>
            <h2 className="text-3xl font-semibold tracking-tight">
              <Link href={requirePath("fr", key)} className="underline-offset-8 hover:underline">
                {services[key]}
              </Link>
            </h2>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-foreground/80">{SUMMARIES[key]}</p>
          </li>
        ))}
      </ul>
      <section aria-labelledby="besoins" className="mx-auto max-w-7xl px-6 pb-24 sm:pb-32">
        <h2 id="besoins" className="titre-section mb-10">Pour votre métier ou un besoin précis</h2>
        <ul className="grid gap-x-14 gap-y-3 sm:grid-cols-2">
          {otherPages.map(({ key, heading }) => (
            <li key={key}>
              <Link href={requirePath("fr", key)} className="inline-flex min-h-11 items-center text-xl underline-offset-8 hover:underline">
                {heading}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
