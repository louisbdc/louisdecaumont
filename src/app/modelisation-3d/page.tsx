import Image from "next/image"
import Link from "next/link"
import { linkClass, serviceMetadata, ServicePage, ServiceSection, type ServiceInfo } from "@/components/service-page"
import { HammerVignette, ReleaseVignette, Vignette } from "@/components/vignette"

const info: ServiceInfo = {
  path: "/modelisation-3d",
  title: "Modélisation 3D et animation 3D pour site web",
  heading: "Modélisation et animation 3D",
  description:
    "Modélisation 3D freelance à Lyon : objets, produits, mécanismes et lieux, animés et intégrés à votre site. Rien à installer pour vos visiteurs. Devis gratuit.",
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
  { href: "/projets/vauvel", title: "Produit dans une boutique en ligne", image: "/screenshots/vauvel.webp" },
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
      "Le prix se fixe sur devis, gratuitement. Il dépend du nombre d'objets, du niveau de détail et des animations. Une photo et une phrase sur ce que vous voulez montrer suffisent pour commencer.",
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
]

export default function ModelisationPage() {
  return (
    <ServicePage
      info={info}
      intro="Un objet, un produit, un mécanisme ou un lieu. Je le modélise, je l'anime et je l'intègre à votre site."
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
          <Link href="/projets/modelisation-3d" className={`mt-10 inline-flex min-h-11 items-center text-lg ${linkClass}`}>
            Lire le projet Modélisation 3D
          </Link>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
