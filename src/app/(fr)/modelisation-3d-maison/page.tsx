import Link from "next/link"
import { ImageCompare } from "@/components/image-compare"
import { linkClass, Prose, serviceMetadata, ServicePage, ServiceSection, type ServiceInfo } from "@/components/service-page"

const info: ServiceInfo = {
  path: "/modelisation-3d-maison",
  title: "Modélisation 3D de maison : maquette interactive en ligne",
  heading: "Modélisation 3D de maison",
  description:
    "Votre maison et son terrain en maquette 3D, à explorer sur téléphone ou ordinateur. Pour vendre, préparer des travaux ou présenter un projet. Devis gratuit.",
  image: "maison-3d",
}

export const metadata = serviceMetadata(info)

const needs = [
  {
    title: "Des plans, si vous en avez",
    text: "Permis, plan de géomètre, avant-projet, même anciens. Sans plan, on part de mesures prises sur place.",
  },
  {
    title: "Des photos de chaque côté",
    text: "Façades, toits, sols, clôtures, arbres. Un téléphone suffit. Les matières de la maquette viennent de là.",
  },
  {
    title: "Une question à trancher",
    text: "Quel sol, quelle implantation, quel avant et quel après ? C'est elle qui décide de ce que l'on pourra changer dans la maquette.",
  },
]

const faq = [
  {
    question: "Combien coûte la modélisation 3D d'une maison ?",
    answer:
      "Le prix se fixe sur devis, gratuitement. Il dépend de trois choses : la taille du terrain, le niveau de détail attendu et ce que l'on doit pouvoir changer (matières, saisons, avant et après). Des plans disponibles réduisent le travail de relevé.",
  },
  {
    question: "Quelle différence avec une image de synthèse ?",
    answer:
      "Une image de synthèse montre un seul point de vue, choisi à l'avance. Une maquette interactive se parcourt : vous tournez autour de la maison, vous la survolez, vous changez l'heure ou le sol. On peut aussi en tirer des images fixes pour une annonce ou un dossier.",
  },
  {
    question: "Faut-il installer un logiciel ?",
    answer:
      "Non. La maquette est une page web. Elle s'ouvre avec un lien, sur un téléphone, une tablette ou un ordinateur, et peut aussi s'intégrer dans un site existant.",
  },
  {
    question: "Êtes-vous architecte ?",
    answer:
      "Non, je suis développeur web. Je ne dessine pas de plans de permis et je ne vérifie pas la structure d'un bâtiment. Je mets en 3D ce qui existe, ou ce que vous et votre architecte avez prévu, pour que tout le monde voie la même chose.",
  },
  {
    question: "La maquette est-elle fidèle au centimètre ?",
    answer:
      "Elle est aussi juste que les mesures dont elle part. Avec un plan de géomètre ou un avant-projet coté, les dimensions sont reprises telles quelles. Quand une dimension est estimée d'après photo, je le signale. Une maquette ne remplace pas un relevé de géomètre.",
  },
  {
    question: "Travaillez-vous seulement à Lyon ?",
    answer:
      "Non. Je suis basé à Lyon, où je peux me déplacer pour prendre des mesures. Ailleurs en France, on travaille avec vos plans et vos photos.",
  },
  {
    question: "Combien de temps faut-il pour obtenir la maquette ?",
    answer:
      "En général 2 à 4 semaines, selon la taille du terrain, le niveau de détail et les plans disponibles. Le devis indique une date, et vous voyez la maquette avancer avant la livraison.",
  },
  {
    question: "Logiciel gratuit ou professionnel pour modéliser sa maison ?",
    answer:
      "Un logiciel gratuit suffit pour tester une disposition de pièces, si vous avez du temps pour l'apprendre. Un professionnel est utile pour le terrain réel, les matières, la lumière et une maquette que vos proches ou vos artisans ouvrent avec un simple lien.",
  },
  {
    question: "Peut-on modéliser l'intérieur d'une maison ?",
    answer:
      "Oui, à partir des plans et de photos de chaque pièce. L'intérieur demande plus de détails que l'extérieur : dites-moi quelles pièces comptent, et on se limite à celles-là.",
  },
]

export default function ModelisationMaisonPage() {
  return (
    <ServicePage
      info={info}
      intro="Je transforme une maison et son terrain en maquette que l'on explore dans le navigateur. On tourne autour, on change l'heure, le sol ou la saison, et l'on se décide en le voyant."
      secondaryLink={{ href: "/projets/modelisation-3d", label: "Voir mes maquettes" }}
      faq={faq}
      contactTitle="Montrez-moi votre maison"
      contactText="Quelques photos et une phrase sur ce que vous voulez faire suffisent pour commencer. Je réponds sous 48 heures."
    >
      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <ServiceSection title="Garder le vieux carrelage, ou le remplacer ?">
          <ImageCompare
            label="Comparer la terrasse actuelle et la terrasse refaite"
            before={{
              src: "/screenshots/3d-terrasse-carrelage.webp",
              alt: "Maquette 3D d'une maison avec sa terrasse en carrelage ancien",
              label: "Aujourd'hui",
            }}
            after={{
              src: "/screenshots/3d-terrasse-gravillons.webp",
              alt: "La même terrasse refaite en béton désactivé, à gravillons apparents",
              label: "Après",
            }}
          />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Faites glisser l&apos;image. Tout ce que vous voyez est modélisé : la maison, les tuiles, la haie, les
            ombres. Sur la vraie maquette, on marche dans le jardin.
          </p>
        </ServiceSection>

        <ServiceSection title="À quoi sert une maquette de maison">
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Préparer des travaux</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Piscine, terrasse, extension, clôture : on place le projet sur le terrain réel et on regarde l&apos;ombre
                qu&apos;il fait à 18 heures en septembre, avant de signer un devis.
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Vendre une maison</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                L&apos;acheteur comprend le terrain et l&apos;orientation avant la visite. Et si la maison demande des
                travaux, il voit le résultat possible. C&apos;est le sujet de la page{" "}
                <Link href="/visite-virtuelle-immobilier" className={linkClass}>
                  visite virtuelle immobilière
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Présenter un projet d&apos;architecture</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Un client lit mal un plan de coupe. Il comprend une maquette du premier coup. Elle peut vivre sur{" "}
                <Link href="/site-internet-architecte" className={linkClass}>
                  le site de l&apos;architecte
                </Link>
                . Pour autre chose qu&apos;une maison, voyez{" "}
                <Link href="/modelisation-3d" className={linkClass}>
                  la modélisation et l&apos;animation 3D
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Se mettre d&apos;accord</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                En famille, en copropriété ou avec un artisan, chacun ouvre le même lien et parle de la même image. Pour
                l&apos;extérieur seul, voyez le{" "}
                <Link href="/services/plan-3d-jardin" className={linkClass}>
                  plan 3D de jardin
                </Link>{" "}
                ; pour la mairie,{" "}
                <Link href="/services/insertion-paysagere" className={linkClass}>
                  l&apos;insertion paysagère
                </Link>
                .
              </p>
            </div>
          </div>
        </ServiceSection>

        <ServiceSection title="La même maison, été comme hiver">
          <ImageCompare
            label="Comparer la maison en fin d'été et sous la neige"
            before={{
              src: "/screenshots/3d-maquette-devant.webp",
              alt: "Maquette 3D de la maison en fin d'été, pelouse verte et rosiers en fleurs",
              label: "Septembre",
            }}
            after={{
              src: "/screenshots/3d-maquette-neige.webp",
              alt: "La même maison sous la neige, arbres sans feuilles",
              label: "Janvier",
            }}
          />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
            La lumière suit la date et l&apos;heure, avec la vraie course du soleil. Pour les terrains en pente, le relief
            vient des données publiques de l&apos;IGN, affinées avec des mesures prises sur place.
          </p>
        </ServiceSection>

        <ServiceSection title="Ce qu'il me faut pour commencer">
          <ul className="grid gap-x-14 gap-y-10 md:grid-cols-3">
            {needs.map((need) => (
              <li key={need.title}>
                <h3 className="text-2xl font-semibold tracking-tight">{need.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-foreground/80">{need.text}</p>
              </li>
            ))}
          </ul>
        </ServiceSection>

        <ServiceSection title="Je ne suis pas architecte">
          <Prose>
            <p>
              Je suis développeur web, et la 3D est l&apos;outil que j&apos;utilise pour montrer un lieu. Je ne remplace ni
              l&apos;architecte, ni le géomètre. Je rends leur travail visible, dans une page que n&apos;importe qui peut
              ouvrir.
            </p>
            <p>
              Mes maquettes actuelles montrent l&apos;extérieur : bâtiments, jardin, piscine, abords. Pour
              l&apos;intérieur d&apos;une maison existante, une visite en photos à 360° est souvent plus simple, et je vous
              le dirai.
            </p>
          </Prose>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
