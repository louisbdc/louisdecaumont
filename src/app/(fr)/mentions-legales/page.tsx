import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"

export const metadata: Metadata = {
  title: "Mentions légales | Louis de Caumont",
  description:
    "Mentions légales du site louisdecaumont.fr : éditeur, SIRET, hébergeur et propriété intellectuelle.",
  alternates: alternatesFor("fr", "mentions-legales"),
}

export default function MentionsLegales() {
  return (
    <div className="px-6 pt-32 pb-24">
      <div className="mx-auto max-w-3xl">
        <Breadcrumb items={[{ label: "Mentions légales" }]} />
        <h1 className="mb-8 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Mentions légales
        </h1>

        <div className="flex flex-col gap-10 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Éditeur du site
            </h2>
            <p>
              <Link href="/a-propos" className="text-foreground underline underline-offset-4">
                Louis de Caumont
              </Link>
              , développeur web freelance
              <br />
              6 allée du Ruisseau de Ribbes, 69160 Tassin-la-Demi-Lune
              <br />
              Téléphone : 07 69 83 67 82
              <br />
              Email : l2caumont@gmail.com
              <br />
              SIRET : 92985203600011
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Hébergement
            </h2>
            <p>
              Ce site est hébergé par Vercel Inc., 440 N Barranca Ave #4133,
              Covina, CA 91723, États-Unis.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Données personnelles
            </h2>
            <p>
              Elles sont décrites dans la{" "}
              <Link href="/confidentialite" className="text-foreground underline underline-offset-4">
                politique de confidentialité
              </Link>
              . Les règles d&apos;un projet sont sur la page{" "}
              <Link href="/conditions" className="text-foreground underline underline-offset-4">
                conditions
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Propriété intellectuelle
            </h2>
            <p>
              L&apos;ensemble du contenu de ce site (textes, images, code) est
              protégé par le droit d&apos;auteur. Toute reproduction sans
              autorisation préalable est interdite.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Liens externes
            </h2>
            <p>
              Ce site contient des liens vers des sites tiers (projets,
              réseaux sociaux, outils). Louis de Caumont ne peut être tenu
              responsable du contenu de ces sites externes ni de leurs
              pratiques en matière de protection des données personnelles.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-foreground">
              Mise à jour
            </h2>
            <p>
              Cette page a été mise à jour le 31 décembre 2026. Louis de Caumont
              se réserve le droit de modifier ces mentions légales à tout moment. Les modifications
              prennent effet dès leur publication sur cette page.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
