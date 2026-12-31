import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { buttonClass, PageHero } from "@/components/page-hero"

const SITE_URL = "https://louisdecaumont.fr"
const PAGE_PATH = "/creation-site-internet-lyon"
const TITLE = "Création de site internet à Lyon : prix et réalisations"
const DESCRIPTION =
  "Création de site internet à Lyon par un développeur freelance : site vitrine dès 3 000 €, boutique en ligne, refonte. Prix affichés, SEO technique inclus, devis gratuit sous 48 h."

const linkClass =
  "font-medium text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PAGE_PATH}`,
    type: "website",
    locale: "fr_FR",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Louis de Caumont, développeur web à Lyon" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-image.png"] },
}

interface Offer {
  readonly title: string
  readonly description: string
  readonly minPrice: number
  readonly maxPrice: number
  readonly delay?: string
  readonly examples: readonly { readonly slug: string; readonly label: string }[]
}

const offers: readonly Offer[] = [
  {
    title: "Création de site vitrine",
    description:
      "De 5 à 15 pages pour présenter votre activité et recevoir des demandes. Pour un artisan, un cabinet, une PME ou une association.",
    minPrice: 3000,
    maxPrice: 8000,
    delay: "3 à 6 semaines",
    examples: [
      { slug: "renov-route", label: "Renov'Route" },
      { slug: "delphine-de-lapeyriere", label: "Delphine de Lapeyrière" },
    ],
  },
  {
    title: "Création de site e-commerce",
    description:
      "Une boutique avec catalogue, panier et paiement. Shopify ou Stripe gère les commandes, et le site reste entièrement dessiné pour votre marque.",
    minPrice: 8000,
    maxPrice: 25000,
    delay: "4 à 8 semaines",
    examples: [
      { slug: "oya", label: "OYA" },
      { slug: "vauvel", label: "Vauvel" },
      { slug: "olesik", label: "Olesik" },
    ],
  },
  {
    title: "Refonte de site internet",
    description:
      "Votre site WordPress, Wix ou Squarespace est lent ou ne vous ressemble plus. Je le reconstruis et je redirige chaque ancienne adresse, pour garder le référencement acquis.",
    minPrice: 4000,
    maxPrice: 12000,
    examples: [{ slug: "joconde-de-retraite", label: "Joconde de Retraite" }],
  },
  {
    title: "Application web",
    description:
      "Comptes, tableau de bord, base de données : un outil pour vos clients ou pour votre équipe, pensé pour évoluer après la première version.",
    minPrice: 10000,
    maxPrice: 40000,
    delay: "3 à 6 mois",
    examples: [
      { slug: "le-carnet-en-ligne", label: "Le Carnet en Ligne" },
      { slug: "stips", label: "Stips" },
    ],
  },
]

const steps = [
  {
    title: "On en parle",
    description:
      "Un échange gratuit de 30 à 60 minutes sur votre activité et ce que vous attendez du site. Vous recevez ensuite un devis détaillé, avec un prix fixe.",
  },
  {
    title: "Vous voyez le site avant qu'il existe",
    description: "Je dessine chaque page sur Figma. Rien n'est développé tant que vous n'avez pas validé.",
  },
  {
    title: "Je le construis",
    description: "Vous suivez l'avancement sur une adresse privée, mise à jour en continu, et vous réagissez sur du concret.",
  },
  {
    title: "Il est en ligne, et vous savez vous en servir",
    description:
      "Je m'occupe du domaine, du certificat et des redirections, puis je vous forme. Toute anomalie signalée dans les 30 jours est corrigée.",
  },
]

const included = [
  "Un design sur mesure, validé avant le développement",
  "Un affichage soigné sur téléphone, tablette et ordinateur",
  "Le SEO technique : balises, plan du site, données structurées",
  "Un score Lighthouse de 90 ou plus",
  "L'accessibilité au niveau AA des règles WCAG",
  "L'hébergement et le certificat SSL configurés",
  "Google Analytics et Search Console connectés",
  "Une heure de formation en visio",
  "30 jours de garantie corrective",
  "Le code, qui vous appartient",
]

const faq = [
  {
    question: "Quel est le prix d'un site internet à Lyon ?",
    answer:
      "Chez moi, un site vitrine sur mesure coûte entre 3 000 et 8 000 €, une refonte entre 4 000 et 12 000 €, une boutique en ligne entre 8 000 et 25 000 € et une application web entre 10 000 et 40 000 €. L'écart dépend surtout du nombre de pages, du design et des fonctions à développer. Le devis est gratuit et son prix est fixe.",
  },
  {
    question: "Combien de temps faut-il pour créer un site internet ?",
    answer:
      "Un site vitrine sur mesure prend 3 à 6 semaines, du premier échange à la mise en ligne. Une boutique en ligne demande 4 à 8 semaines, une application web 3 à 6 mois. Ces délais comprennent le design, le développement, les tests et la formation.",
  },
  {
    question: "Le référencement est-il inclus ?",
    answer:
      "Le SEO technique est toujours inclus : structure des pages, balises, données structurées, plan du site, vitesse et affichage mobile. Le travail de fond, comme la recherche de mots-clés et la rédaction de guides, se décide à part, selon votre marché.",
  },
  {
    question: "Pourquoi ne pas utiliser WordPress ?",
    answer:
      "WordPress convient à beaucoup de sites. Je travaille avec Next.js, ou Astro pour les boutiques, parce que les pages sont préparées à l'avance : elles s'ouvrent vite et il n'y a pas d'extensions à mettre à jour. Si WordPress est le meilleur choix pour vous, je vous le dirai.",
  },
  {
    question: "Le site m'appartient-il vraiment ?",
    answer:
      "Oui. Le code vous appartient et ne dépend d'aucun outil à moi. Vous pouvez le confier à quelqu'un d'autre quand vous voulez. Un forfait de maintenance mensuel existe, il est facultatif.",
  },
  {
    question: "Peut-on se rencontrer à Lyon ?",
    answer:
      "Oui, un rendez-vous dans la région lyonnaise est possible. Le reste du projet se passe à distance, avec un point chaque semaine en visio. J'ai aussi travaillé pour des clients à Paris, en Belgique et en Suisse.",
  },
  {
    question: "Comment se passe le paiement ?",
    answer:
      "30 % à la signature du devis, 30 % à la validation du design et 40 % à la mise en ligne. Pour une application web, le paiement suit des étapes de deux semaines.",
  },
]

const euros = (amount: number) => amount.toLocaleString("fr-FR")

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Création de site internet",
  name: "Création de site internet à Lyon",
  description: DESCRIPTION,
  url: `${SITE_URL}${PAGE_PATH}`,
  provider: {
    "@type": "ProfessionalService",
    name: "Louis de Caumont",
    url: SITE_URL,
    image: `${SITE_URL}/og-image.png`,
    email: "l2caumont@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lyon",
      addressRegion: "Auvergne-Rhône-Alpes",
      addressCountry: "FR",
    },
  },
  areaServed: [
    { "@type": "City", name: "Lyon" },
    { "@type": "Country", name: "France" },
  ],
  offers: offers.map((offer) => ({
    "@type": "Offer",
    name: offer.title,
    description: offer.description,
    priceSpecification: {
      "@type": "PriceSpecification",
      priceCurrency: "EUR",
      minPrice: offer.minPrice,
      maxPrice: offer.maxPrice,
    },
  })),
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
}

export default function CreationSiteLyonPage() {
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <PageHero
        image="freelance"
        title="Création de site internet à Lyon"
        breadcrumb={[{ label: "Création de site internet à Lyon" }]}
      >
        <p>
          Je suis Louis, développeur web freelance à Lyon. Je dessine et je construis votre site moi-même, à partir de
          3 000 €, et vous me parlez directement du début à la fin.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/contact" className={buttonClass}>
            Demander un devis gratuit
          </Link>
          <a href="#prix" className={`inline-flex min-h-11 items-center text-lg ${linkClass}`}>
            Voir les prix
          </a>
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <h2 className="titre-section max-w-4xl">Deux sites faits pour des entreprises lyonnaises</h2>
        <div className="mt-16 grid items-center gap-x-14 gap-y-7 lg:grid-cols-[1.7fr_1fr]">
          <Image
            src="/screenshots/renov-route-2026.webp"
            alt="Page d'accueil du site de Renov'Route, entreprise de marquage au sol à Lyon"
            width={1280}
            height={800}
            sizes="(max-width: 1024px) 100vw, 800px"
            className="aspect-[16/10] w-full rounded-xl object-cover object-top"
          />
          <div>
            <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">Renov&apos;Route</h3>
            <p className="mt-4 text-lg leading-relaxed text-foreground/80">
              Une entreprise de marquage au sol. Personne ne cherche son nom, alors le site répond à ce que les gens
              cherchent : la largeur d&apos;une place handicapé, le prix d&apos;un marquage. Plus de cinquante guides et
              des pages par commune mènent à la demande de devis.
            </p>
            <Link href="/projets/renov-route" className={`mt-5 inline-flex min-h-11 items-center text-lg ${linkClass}`}>
              Lire le projet Renov&apos;Route
            </Link>
          </div>
        </div>
        <div className="mt-24 grid items-center gap-x-14 gap-y-7 lg:grid-cols-[1fr_1.7fr]">
          <Image
            src="/screenshots/joconde-2026.webp"
            alt="Page d'accueil du site de Joconde de Retraite, cabinet de conseil à Lyon"
            width={1280}
            height={800}
            sizes="(max-width: 1024px) 100vw, 800px"
            className="aspect-[16/10] w-full rounded-xl object-cover object-top lg:order-2"
          />
          <div>
            <h3 className="text-3xl font-semibold tracking-tight sm:text-4xl">Joconde de Retraite</h3>
            <p className="mt-4 text-lg leading-relaxed text-foreground/80">
              Un cabinet de conseil en retraite. Première version en 2025, puis refonte un an plus tard, quand le
              cabinet a changé d&apos;identité : nouvelles pages d&apos;offres, équipe, vidéos, et chaque page vérifiée
              sur téléphone.
            </p>
            <Link
              href="/projets/joconde-de-retraite"
              className={`mt-5 inline-flex min-h-11 items-center text-lg ${linkClass}`}
            >
              Lire le projet Joconde de Retraite
            </Link>
          </div>
        </div>
      </section>

      <section id="prix" className="clair scroll-mt-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <h2 className="titre-section max-w-4xl">Le prix de votre site internet</h2>
          <p className="mt-7 max-w-2xl text-xl leading-relaxed text-foreground/80">
            Voici mes fourchettes. Le devis fixe le montant exact avant de commencer, et il ne bouge plus.
          </p>
          <div className="mt-16 space-y-16 sm:mt-20 sm:space-y-20">
            {offers.map((offer) => (
              <div key={offer.title} className="grid gap-x-14 gap-y-4 md:grid-cols-[1.35fr_1fr]">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{offer.title}</h3>
                  <p className="mt-3 max-w-xl text-lg leading-relaxed text-foreground/80">{offer.description}</p>
                  <p className="mt-3 text-muted-foreground">
                    {offer.examples.length > 1 ? "Exemples : " : "Exemple : "}
                    {offer.examples.map((example, index) => (
                      <span key={example.slug}>
                        {index > 0 && ", "}
                        <Link href={`/projets/${example.slug}`} className={linkClass}>
                          {example.label}
                        </Link>
                      </span>
                    ))}
                  </p>
                </div>
                <div className="md:text-right">
                  <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    {euros(offer.minPrice)} à {euros(offer.maxPrice)} €
                  </p>
                  {offer.delay && <p className="mt-2 text-lg text-muted-foreground">{offer.delay}</p>}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-20 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Pour comparer avec le reste du marché, lisez{" "}
            <Link href="/blog/combien-coute-un-site-internet" className={linkClass}>
              combien coûte un site internet
            </Link>
            . Pour préparer votre demande, voici{" "}
            <Link href="/blog/cahier-des-charges-site-web" className={linkClass}>
              comment écrire un cahier des charges
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <section>
          <h2 className="titre-section max-w-4xl">Agence web à Lyon ou développeur freelance ?</h2>
          <div className="mt-10 grid gap-x-14 gap-y-10 text-lg leading-relaxed text-foreground/80 md:grid-cols-2">
            <div>
              <h3 className="mb-3 text-2xl font-semibold tracking-tight text-foreground">Prenez une agence si</h3>
              <p>
                Votre projet demande plusieurs métiers en même temps : une campagne de publicité, un tournage, une
                identité complète, une équipe disponible chaque jour. Vous paierez aussi cette organisation.
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-2xl font-semibold tracking-tight text-foreground">Prenez un freelance si</h3>
              <p>
                Vous voulez un bon site et une seule personne à appeler. Celui qui vous écoute est celui qui code :
                rien ne se perd en route, et votre budget va dans le site.
              </p>
            </div>
          </div>
          <p className="mt-10 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Vous hésitez encore ? Voici{" "}
            <Link href="/blog/choisir-developpeur-freelance-web" className={linkClass}>
              comment choisir un développeur web freelance
            </Link>
            , moi ou quelqu&apos;un d&apos;autre.
          </p>
        </section>

        <section>
          <h2 className="titre-section max-w-4xl">Un site que l&apos;on trouve sur Google</h2>
          <div className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-foreground/80">
            <p>
              Un beau site que personne ne voit ne sert à rien. Avant de dessiner, je regarde ce que vos clients tapent
              vraiment dans Google, et chaque page répond à une de ces recherches.
            </p>
            <p>
              Pour une entreprise locale, la fiche Google compte autant que le site. J&apos;explique comment faire
              travailler les deux ensemble dans{" "}
              <Link href="/blog/seo-local-lyon" className={linkClass}>
                le guide du SEO local à Lyon
              </Link>
              . Si vous avez déjà un site, commencez par{" "}
              <Link href="/blog/refonte-site-web" className={linkClass}>
                réussir une refonte sans perdre ses positions
              </Link>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="titre-section max-w-4xl">Comment se passe la création</h2>
          <ol className="mt-14 grid gap-x-14 gap-y-12 md:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title}>
                <h3 className="text-2xl font-semibold tracking-tight">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-3 max-w-xl text-lg leading-relaxed text-foreground/80">{step.description}</p>
              </li>
            ))}
          </ol>
          <Link href="/methode" className={`mt-10 inline-flex min-h-11 items-center text-lg ${linkClass}`}>
            Lire ma méthode en détail
          </Link>
        </section>

        <section>
          <h2 className="titre-section max-w-4xl">Toujours inclus dans le prix</h2>
          <ul className="mt-12 grid list-disc gap-x-14 gap-y-4 pl-5 text-lg leading-relaxed text-foreground/85 marker:text-muted-foreground md:grid-cols-2">
            {included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="titre-section max-w-4xl">Vos questions</h2>
          <div className="mt-12 max-w-4xl space-y-3">
            {faq.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl bg-card [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 p-6 text-xl font-semibold">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-2xl font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-3xl px-6 pb-7 text-lg leading-relaxed text-foreground/80">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section>
          <h2 className="titre-section max-w-4xl">Parlez-moi de votre site</h2>
          <p className="mt-7 mb-9 max-w-2xl text-xl leading-relaxed text-foreground/80">
            Dites-moi ce que fait votre entreprise et ce que le site doit changer. Je réponds sous 48 heures, sans
            engagement.
          </p>
          <Link href="/contact" className={buttonClass}>
            Demander un devis gratuit
          </Link>
        </section>
      </div>
    </article>
  )
}
