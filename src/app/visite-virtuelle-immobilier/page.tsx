import Link from "next/link"
import { ImageCompare } from "@/components/image-compare"
import { linkClass, Prose, serviceMetadata, ServicePage, ServiceSection, type ServiceInfo } from "@/components/service-page"

const info: ServiceInfo = {
  path: "/visite-virtuelle-immobilier",
  title: "Visite virtuelle immobilier : 360°, maquette 3D ou staging ?",
  heading: "Visite virtuelle immobilière en 3D",
  description:
    "Visite virtuelle pour l'immobilier : quand choisir la photo 360°, le home staging virtuel ou la maquette 3D interactive. Pour agences, vendeurs et promoteurs.",
  image: "immobilier",
}

export const metadata = serviceMetadata(info)

const formats = [
  {
    name: "Photo à 360°",
    shows: "L'intérieur tel qu'il est le jour de la prise de vue",
    choose: "Le bien est en bon état et l'intérieur fait vendre",
    limit: "Ne montre ni les travaux, ni une autre saison",
  },
  {
    name: "Home staging virtuel",
    shows: "Une pièce vide ou datée, meublée sur une photo",
    choose: "Il faut quelques images fortes pour l'annonce",
    limit: "Une image fixe : on ne s'y déplace pas",
  },
  {
    name: "Maquette 3D interactive",
    shows: "La maison, le terrain et ce qu'ils peuvent devenir",
    choose: "Le bien a des travaux, un beau terrain, ou n'est pas encore construit",
    limit: "Demande des plans ou des mesures",
  },
] as const

const faq = [
  {
    question: "Qu'est-ce qu'une visite virtuelle immobilière ?",
    answer:
      "C'est une présentation d'un bien que l'on explore à distance, depuis un navigateur. Il en existe deux grandes familles : la visite en photos à 360°, qui montre le lieu tel qu'il est, et la maquette 3D, qui reconstruit le bâtiment et permet aussi de montrer ce qui n'existe pas encore.",
  },
  {
    question: "Combien coûte une visite virtuelle en 3D ?",
    answer:
      "Pour une maquette 3D, le devis est gratuit et dépend de la taille du bien, du niveau de détail et des variantes à montrer. Une visite en photos à 360° coûte en général moins cher, car il n'y a rien à modéliser. Si elle suffit pour votre bien, prenez-la.",
  },
  {
    question: "Une visite virtuelle remplace-t-elle la vraie visite ?",
    answer:
      "Non. Elle la prépare. L'acheteur arrive en connaissant le terrain, l'orientation et les abords, et il pose de meilleures questions. Ceux à qui le bien ne convient pas le voient avant de se déplacer.",
  },
  {
    question: "Peut-on mettre la maquette dans une annonce ?",
    answer:
      "Un lien se partage partout où un lien est accepté : e-mail, message, réseaux sociaux, page du bien sur le site de l'agence. Pour les portails qui n'acceptent que des photos, on tire des images fixes de la maquette.",
  },
  {
    question: "Peut-on montrer des travaux qui ne sont pas faits ?",
    answer:
      "Oui, c'est le principal intérêt de la 3D, à condition que l'acheteur sache ce qu'il regarde. La maquette sépare donc toujours l'état actuel et le projet, avec une mention visible sur chacun.",
  },
  {
    question: "Est-ce adapté à une vente entre particuliers ?",
    answer:
      "Oui, surtout pour une maison avec du terrain, une vue ou des travaux à prévoir. Pour un appartement en bon état, de bonnes photos et un plan suffisent le plus souvent.",
  },
  {
    question: "Peut-on faire une visite virtuelle avec son smartphone ?",
    answer:
      "Oui, pour des photos à 360° d'un bien tel qu'il est : des applications assemblent les prises de vue. Pour montrer le terrain, l'ensoleillement ou des travaux à venir, il faut une maquette 3D.",
  },
  {
    question: "Combien de temps faut-il pour une visite virtuelle en 3D ?",
    answer:
      "En général 2 à 4 semaines pour une maquette 3D, selon la taille du bien et le nombre de variantes. Le devis indique une date, que l'on cale sur la mise en vente.",
  },
  {
    question: "Quels documents fournir ?",
    answer:
      "Des photos du bien et de ses abords, et les plans si vous en avez. L'adresse sert à retrouver le relief réel du terrain.",
  },
]

export default function VisiteVirtuellePage() {
  return (
    <ServicePage
      info={info}
      intro="Une photo montre ce qui est là. Une maquette 3D montre aussi ce que la maison peut devenir. Pour une agence, un vendeur ou un promoteur, elle s'ouvre d'un simple lien."
      secondaryLink={{ href: "#comparer", label: "Comparer les formats" }}
      faq={faq}
      contactTitle="Un bien difficile à montrer ?"
      contactText="Envoyez-moi l'annonce ou quelques photos. Je vous dis si une maquette a un intérêt pour ce bien, et combien elle coûterait."
    >
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <ServiceSection title="Vendre l'après sans cacher l'aujourd'hui">
          <ImageCompare
            label="Comparer les abords de la piscine avant et après travaux"
            before={{
              src: "/screenshots/3d-bassin-avant.webp",
              alt: "Maquette 3D d'une piscine entourée d'un carrelage ancien",
              label: "État actuel",
            }}
            after={{
              src: "/screenshots/3d-bassin-apres.webp",
              alt: "La même piscine entourée d'un béton désactivé clair",
              label: "Projet",
            }}
          />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Faites glisser l&apos;image. Un acheteur qui hésite devant une terrasse fatiguée voit ce qu&apos;elle donnerait
            refaite, et sait exactement ce qui est vrai aujourd&apos;hui.
          </p>
        </ServiceSection>
      </div>

      <section id="comparer" className="clair scroll-mt-16 bg-background">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <h2 className="titre-section max-w-4xl">Quelle visite virtuelle pour quel bien ?</h2>
          <div className="mt-14 space-y-14">
            {formats.map((format) => (
              <div key={format.name} className="grid gap-x-14 gap-y-5 lg:grid-cols-[1fr_2.4fr]">
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{format.name}</h3>
                <dl className="grid gap-x-10 gap-y-5 text-lg leading-relaxed sm:grid-cols-3">
                  <div>
                    <dt className="font-semibold">Ce qu&apos;on voit</dt>
                    <dd className="mt-1 text-foreground/80">{format.shows}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">À choisir si</dt>
                    <dd className="mt-1 text-foreground/80">{format.choose}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Limite</dt>
                    <dd className="mt-1 text-foreground/80">{format.limit}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-16 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Je ne fais que des maquettes 3D. Pour une visite à 360° ou un home staging, un photographe immobilier fera
            mieux que moi.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <ServiceSection title="Pour quels vendeurs">
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-3">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Agences immobilières</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Pour les biens que les photos desservent : grand terrain, maison à rénover, propriété avec dépendances.
                La maquette s&apos;ouvre aussi en rendez-vous, sur une tablette, pour obtenir le mandat.
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Particuliers</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Vous vendez votre maison vous-même et elle a un potentiel que les visiteurs ne voient pas. Vous leur
                envoyez un lien avant qu&apos;ils viennent.
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Promoteurs et lotisseurs</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Rien n&apos;est construit, il n&apos;y a donc rien à photographier. On montre l&apos;implantation, les
                ombres et les vues à partir des plans.
              </p>
            </div>
          </div>
        </ServiceSection>

        <ServiceSection title="Un terrain se comprend d'en haut">
          <Prose>
            <p>
              J&apos;ai modélisé une propriété entière, un ancien corps de ferme avec sa cour, son jardin et ses étangs, sur
              le relief réel fourni par l&apos;IGN. On passe du portail au fond du parc en deux gestes, et on voit où tombe
              le soleil à chaque heure.
            </p>
            <p>
              Les images et les explications sont dans le projet{" "}
              <Link href="/projets/modelisation-3d" className={linkClass}>
                Modélisation 3D
              </Link>
              . Pour savoir ce qu&apos;il faut fournir, lisez{" "}
              <Link href="/modelisation-3d-maison" className={linkClass}>
                comment se passe la modélisation d&apos;une maison
              </Link>
              , ou voyez mes autres{" "}
              <Link href="/modelisation-3d" className={linkClass}>
                modélisations et animations 3D
              </Link>
              .
            </p>
          </Prose>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
