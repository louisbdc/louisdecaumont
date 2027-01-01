import Link from "next/link"
import { ImagePicker } from "@/components/image-picker"
import { linkClass, Prose, serviceMetadata, ServicePage, ServiceSection, type ServiceInfo } from "@/components/service-page"

const info: ServiceInfo = {
  path: "/configurateur-3d",
  title: "Configurateur 3D sur mesure pour votre site ou boutique",
  heading: "Configurateur 3D pour votre site",
  description:
    "Configurateur 3D sur mesure : vos clients choisissent matières, couleurs et options et voient le résultat. Compatible Shopify, sans logiciel. Devis gratuit.",
  image: "configurateur",
}

export const metadata = serviceMetadata(info)

const floors = [
  {
    src: "/screenshots/3d-terrasse-carrelage.webp",
    alt: "Terrasse en carrelage ancien, dans une maquette 3D",
    label: "Carrelage ancien",
  },
  { src: "/screenshots/3d-terrasse-beton.webp", alt: "La même terrasse en béton coulé", label: "Béton coulé" },
  {
    src: "/screenshots/3d-terrasse-gravillons.webp",
    alt: "La même terrasse en béton désactivé, à gravillons apparents",
    label: "Béton désactivé",
  },
]

const faq = [
  {
    question: "Qu'est-ce qu'un configurateur 3D ?",
    answer:
      "C'est un outil, intégré à une page web, qui laisse le client choisir les options d'un produit (matière, couleur, dimensions, accessoires) et lui montre aussitôt le résultat en trois dimensions. Il peut aussi calculer le prix et envoyer la configuration dans le panier ou dans une demande de devis.",
  },
  {
    question: "Combien coûte un configurateur 3D sur mesure ?",
    answer:
      "Le prix se fixe sur devis, gratuitement. Il dépend du nombre de produits à modéliser, du nombre d'options qui se combinent et du lien avec votre boutique. Commencer par un seul produit permet de vérifier l'intérêt avant d'aller plus loin.",
  },
  {
    question: "Est-ce compatible avec Shopify ?",
    answer:
      "Oui. J'ai construit des boutiques avec des vues 3D reliées à Shopify, qui garde le panier, le paiement et les stocks. Le configurateur transmet le choix du client à la commande.",
  },
  {
    question: "Un configurateur 3D ralentit-il le site ?",
    answer:
      "Pas s'il est chargé au bon moment. La page s'affiche d'abord avec une image, et la 3D arrive ensuite. Si l'appareil est trop faible, l'image reste et le client peut quand même choisir et acheter.",
  },
  {
    question: "Faut-il déjà avoir des modèles 3D ?",
    answer:
      "Non. Je peux les créer à partir de photos et de cotes. Si vous avez des fichiers de fabrication, ils servent de base après allègement pour le web.",
  },
  {
    question: "Peut-on intégrer un configurateur 3D à WordPress ou WooCommerce ?",
    answer:
      "Oui. Le configurateur est un module web : il s'intègre dans une page existante. Le lien avec le panier demande un développement adapté à votre boutique, chiffré dans le devis.",
  },
  {
    question: "Configurateur sur mesure ou solution en abonnement ?",
    answer:
      "Une solution en abonnement démarre vite et convient à un produit simple avec des options standard. Le sur-mesure se justifie quand les options se combinent, que le prix suit vos propres règles ou que l'outil doit ressembler à votre marque. Le code vous appartient.",
  },
  {
    question: "Combien de temps faut-il pour créer un configurateur 3D ?",
    answer:
      "En général 4 à 8 semaines pour un seul produit, et 3 à 6 mois pour un catalogue relié à votre boutique. Le devis indique une date. Commencer par un seul produit permet de mettre en ligne une première version plus tôt.",
  },
  {
    question: "Un configurateur 3D fonctionne-t-il sur smartphone ?",
    answer:
      "Oui. On tourne le produit au doigt et les options restent sous le pouce. Si le téléphone est trop faible pour la 3D, une image prend le relais et la commande reste possible.",
  },
]

export default function ConfigurateurPage() {
  return (
    <ServicePage
      info={info}
      intro="Vos clients choisissent la matière, la couleur ou les options, et voient le résultat avant de commander. Je construis le configurateur et je le relie à votre boutique."
      secondaryLink={{ href: "#essayer", label: "Essayer un exemple" }}
      faq={faq}
      contactTitle="Quel produit voulez-vous montrer ?"
      contactText="Envoyez-moi une photo et la liste des options. Je vous dis ce qui vaut la peine d'être en 3D, et ce qui peut rester en photo."
    >
      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <section id="essayer" className="scroll-mt-24">
          <h2 className="titre-section max-w-4xl">Essayez : changez le sol</h2>
          <div className="mt-10">
            <ImagePicker legend="Choisissez une matière" options={floors} />
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Ces trois vues sortent d&apos;une même maquette. Dans la version complète, on tourne aussi autour de la maison et
            on change l&apos;heure.
          </p>
        </section>

        <ServiceSection title="Deux boutiques où j'ai utilisé la 3D">
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Vauvel</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Une veste qui change de couleur sous la pluie. Une photo ne peut pas le montrer, alors le site propose une
                penderie en 3D pour comparer les coloris. Des tests simulent un téléphone trop faible ou un fichier
                manquant : on doit toujours pouvoir acheter.
              </p>
              <Link href="/projets/vauvel" className={`mt-4 inline-flex min-h-11 items-center text-lg ${linkClass}`}>
                Lire le projet Vauvel
              </Link>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">OYA</h3>
              <p className="mt-3 text-lg leading-relaxed text-foreground/80">
                Une alarme personnelle vendue en cinq langues. Le produit se regarde sous tous les angles sur sa fiche, et
                un quiz aide à choisir le bon modèle.
              </p>
              <Link href="/projets/oya" className={`mt-4 inline-flex min-h-11 items-center text-lg ${linkClass}`}>
                Lire le projet OYA
              </Link>
            </div>
          </div>
        </ServiceSection>

        <ServiceSection title="Quand un configurateur vaut la peine">
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Oui, probablement</h3>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-lg leading-relaxed text-foreground/80 marker:text-muted-foreground">
                <li>Les options se combinent et il serait trop long de tout photographier.</li>
                <li>Le client hésite parce qu&apos;il n&apos;arrive pas à imaginer le résultat.</li>
                <li>Le produit est fabriqué à la demande : meuble, portail, pergola, escalier.</li>
              </ul>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Non, gardez vos photos</h3>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-lg leading-relaxed text-foreground/80 marker:text-muted-foreground">
                <li>Vous avez trois coloris et de bonnes images de chacun.</li>
                <li>Le produit se choisit au toucher ou à l&apos;odeur.</li>
                <li>La boutique n&apos;a pas encore de visiteurs : commencez par le référencement.</li>
              </ul>
            </div>
          </div>
        </ServiceSection>

        <ServiceSection title="Pour un lieu plutôt qu'un produit">
          <Prose>
            <p>
              Le même principe fonctionne pour une maison ou un jardin : on change les matières, la saison ou
              l&apos;implantation. Voyez la{" "}
              <Link href="/modelisation-3d-maison" className={linkClass}>
                modélisation 3D de maison
              </Link>{" "}
              et la{" "}
              <Link href="/visite-virtuelle-immobilier" className={linkClass}>
                visite virtuelle immobilière
              </Link>
              . Si des images suffisent, la{" "}
              <Link href="/services/modelisation-3d-produit" className={linkClass}>
                modélisation 3D de produit
              </Link>{" "}
              demande moins de travail qu&apos;un configurateur.
            </p>
          </Prose>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
