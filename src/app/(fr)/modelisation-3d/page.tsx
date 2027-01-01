import Image from "next/image"
import Link from "next/link"
import { linkClass, serviceMetadata, ServicePage, ServiceSection, type ServiceInfo } from "@/components/service-page"
import { HammerVignette, ReleaseVignette, Vignette } from "@/components/vignette"

const info: ServiceInfo = {
  path: "/modelisation-3d",
  title: "Modélisation 3D : infographiste 3D freelance à Lyon",
  heading: "Modélisation et animation 3D",
  description:
    "Modélisation 3D à Lyon et à distance : maison, architecture, jardin, produit, mécanisme. Images, animations et maquettes interactives. Devis gratuit.",
  image: "objets-3d",
  visual: (
    <Vignette
      name="exploded"
      className="absolute top-14 right-0 -z-[5] h-[34%] md:top-14 md:h-[calc(100%-3.5rem)] md:w-[46%]!"
    />
  ),
}

export const metadata = serviceMetadata(info)

const hammerCases = [
  { label: "Frapper", text: "L'écran recule sous le choc et se fissure." },
  { label: "Recommencer", text: "Les fissures s'effacent, puis le marteau retombe." },
] as const

const examples = [
  { href: "/modelisation-3d-maison", title: "Maison et terrain", image: "/screenshots/3d-maquette-devant.webp" },
  { href: "/visite-virtuelle-immobilier", title: "Visite virtuelle immobilière", image: "/screenshots/3d-cour.webp" },
  { href: "/configurateur-3d", title: "Configurateur 3D", image: "/screenshots/3d-terrasse-gravillons.webp" },
  { href: "/services/perspective-3d-architecture", title: "Perspective 3D d'architecture", image: "/3d/villa-soir.webp" },
  { href: "/services/modelisation-3d-produit", title: "Produit, packshot et vue éclatée", image: "/3d/enceinte-eclatee.webp" },
  { href: "/services/plan-3d-jardin", title: "Jardin, terrasse et piscine", image: "/3d/villa-jardin.webp" },
  { href: "/services/insertion-paysagere", title: "Insertion paysagère pour un permis", image: "/3d/villa-terrain.webp" },
  { href: "/projets/vauvel", title: "Produit dans une boutique en ligne", image: "/screenshots/vauvel.webp" },
] as const

const readings = [
  { href: "/projets/modelisation-3d", label: "Lire le projet Modélisation 3D" },
  { href: "/services/animation-3d", label: "Animation 3D pour un produit, un mécanisme ou un logo" },
  { href: "/blog/video-produit-3d", label: "Une vidéo produit en 3D, plan par plan" },
  { href: "/blog/vue-eclatee-3d", label: "La vue éclatée : enceinte, drone, montre et haut-parleur" },
  { href: "/blog/planning-4d-bim-4d", label: "Un chantier de maison en 4D, étape par étape" },
  { href: "/blog/prix-modelisation-3d", label: "Les prix d'une modélisation 3D" },
  { href: "/blog/modelisation-3d-a-partir-de-photos", label: "Faire un modèle 3D à partir de photos" },
] as const

const faq = [
  {
    question: "Que peut-on modéliser en 3D pour un site web ?",
    answer:
      "Un produit, un mécanisme, un emballage, un appareil, un bâtiment ou une idée abstraite. Les objets de ce site vont d'un ordinateur portable à un cadenas, en passant par trois bras articulés.",
  },
  {
    question: "Combien coûte une modélisation 3D ?",
    answer:
      "Les tarifs publiés par des prestataires français vont de 150 à 600 € pour un packshot de produit et d'environ 400 à 2 500 € HT pour une perspective de bâtiment. Chez moi, le prix se fixe sur devis gratuit, selon le nombre d'objets, le niveau de détail et les animations.",
  },
  {
    question: "La 3D ralentit-elle un site internet ?",
    answer:
      "Pas si elle est faite pour le web. Sur ce site, le texte s'affiche d'abord et un objet ne se dessine que lorsqu'il est à l'écran. Si l'appareil ne sait pas afficher la 3D, le texte reste lisible.",
  },
  {
    question: "Faut-il déjà avoir un fichier 3D ?",
    answer:
      "Non. Je peux partir de photos et de cotes. Si vous avez des fichiers de fabrication, ils servent de base après allègement pour le web.",
  },
  {
    question: "Avec quels outils ces objets sont-ils faits ?",
    answer:
      "Blender et Three.js. Les objets s'affichent et s'animent directement dans le navigateur, sans rien installer.",
  },
  {
    question: "Quelle différence entre une image 3D, une vidéo 3D et une 3D interactive ?",
    answer:
      "L'image montre un seul point de vue. La vidéo impose un trajet et une durée. La 3D interactive répond au visiteur : il tourne l'objet, le fait défiler ou l'actionne. Un même modèle peut servir aux trois.",
  },
  {
    question: "Photos ou modélisation 3D pour présenter un produit ?",
    answer:
      "Les photos montrent la matière réelle et suffisent pour beaucoup de produits. La 3D devient utile quand il faut montrer un mécanisme, l'intérieur, de nombreuses variantes ou un produit qui n'est pas encore fabriqué.",
  },
  {
    question: "Combien de temps faut-il pour une modélisation 3D ?",
    answer:
      "En général 1 à 2 semaines pour un objet simple, et 2 à 4 semaines pour une scène animée au défilement. Le devis indique une date, et vous voyez l'objet avancer chaque semaine.",
  },
  {
    question: "Faut-il un studio 3D ou un développeur ?",
    answer:
      "Un studio convient pour un film ou des images très réalistes. Pour une 3D qui vit dans une page web, il faut aussi l'alléger, l'animer et prévoir les téléphones modestes. Je fais les deux : le modèle et son intégration dans le site.",
  },
  {
    question: "Quel format de fichier 3D pour un site web ?",
    answer:
      "Le plus courant est le glTF, et sa version compacte GLB. Un fichier de CAO ou de logiciel 3D doit d'abord être converti et allégé.",
  },
  {
    question: "La 3D s'affiche-t-elle bien sur mobile ?",
    answer:
      "Oui, si elle est prévue pour. Les objets de cette page s'affichent sur téléphone, sans application à installer. Pour les visiteurs qui ont réduit les animations, l'objet reste fixe.",
  },
]

export default function ModelisationPage() {
  return (
    <ServicePage
      info={info}
      intro="Un objet, un produit, un bâtiment ou un jardin. Je le modélise, je l'anime et je vous livre des images ou une maquette à explorer."
      secondaryLink={{ href: "#objets", label: "Voir des objets" }}
      faq={faq}
      contactTitle="Que voulez-vous montrer en 3D ?"
      contactText="Une photo et une phrase suffisent pour commencer."
    >
      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <section id="objets" className="scroll-mt-24">
          <h2 className="titre-section max-w-4xl">Des objets 3D créés pour ce site</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            <li>
              <Vignette name="padlock" className="aspect-square" />
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">Un mécanisme</h3>
            </li>
            <li>
              <ReleaseVignette className="aspect-square" />
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">Un bouton</h3>
            </li>
            <li>
              <Vignette name="critic" className="aspect-square mask-b-from-70%" />
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">Un robot</h3>
            </li>
          </ul>
        </section>

        <ServiceSection title="Une animation 3D qui répond au visiteur">
          <HammerVignette cases={hammerCases} hint="Essayez." />
        </ServiceSection>

        <ServiceSection title="Des lieux et des produits en 3D">
          <ul className="grid gap-x-12 gap-y-14 sm:grid-cols-2">
            {examples.map(({ href, title, image }) => (
              <li key={href}>
                <Link href={href} className="group block">
                  <Image
                    src={image}
                    alt={`Aperçu : ${title}`}
                    width={1280}
                    height={800}
                    sizes="(max-width: 640px) 100vw, 600px"
                    className="aspect-[16/10] w-full rounded-xl object-cover object-top"
                  />
                  <h3 className="mt-5 text-2xl font-semibold tracking-tight underline-offset-4 group-hover:underline">
                    {title}
                  </h3>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-10 space-y-1 text-lg">
            {readings.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={`inline-flex min-h-11 items-center ${linkClass}`}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
