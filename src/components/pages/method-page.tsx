import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { buttonClass, PageHero } from "@/components/page-hero"
import { HammerVignette, ReleaseVignette, Vignette } from "@/components/vignette"
import { getAllProjects } from "@/lib/projects"
import { reviewers } from "@/lib/reviewers"

const rules = [
  {
    title: "Réfléchir avant de coder",
    text: "Dire ses hypothèses. Si la demande se comprend de deux façons, poser la question au lieu de trancher en silence.",
  },
  {
    title: "Le minimum qui résout le problème",
    text: "Pas d'option ni de fonction que personne n'a demandée. Si une solution plus simple existe, la proposer.",
  },
  {
    title: "Des changements chirurgicaux",
    text: "Ne toucher qu'au nécessaire et suivre le style en place. Un défaut croisé en route se signale, il ne se corrige pas en douce.",
  },
  {
    title: "Une réussite qui se vérifie",
    text: "Un bug se reproduit d'abord par un test qui échoue. Quand ce test passe, le bug est corrigé.",
  },
] as const

const steps = [
  {
    title: "Cadrer la demande",
    vignette: "frame",
    short: "Ce qui doit changer, pour qui, et à quoi on verra que c'est réussi.",
  },
  {
    title: "Découper en tâches",
    vignette: "split",
    short: "Une demande devient plusieurs petites tâches, chacune avec son agent.",
    more: "Chaque agent a sa branche et sa copie du projet. Deux agents ne touchent jamais les mêmes fichiers en même temps.",
  },
  {
    title: "Coder et tester",
    vignette: "write",
    short: "L'agent écrit le code et ses tests, puis les lance.",
  },
  {
    title: "Relire le code",
    vignette: "review",
    short: "D'autres agents, qui n'ont pas écrit ce code, cherchent ce qui cloche.",
    more: "Chaque défaut signalé est vérifié avant d'être corrigé.",
  },
  {
    title: "Vérifier à l'écran",
    vignette: "see",
    short: "Le vrai parcours est joué dans l'application, sur ordinateur et téléphone.",
    more: "Écran vide et accès refusé compris : une page peut répondre sans erreur et n'afficher rien.",
  },
  {
    title: "Mettre en ligne",
    vignette: "release",
    short: "Rien ne part sans une décision humaine.",
    more: "Ce qui est validé rejoint d'abord une version de préparation.",
  },
] as const

const portraits = ["critic", "breaker", "tester"] as const

const reviewLevels = [
  { change: "Droits d'accès, paiement, données personnelles, e-mails, suppression", review: "Les trois" },
  { change: "Un écran ou un comportement qui change", review: "Critique et testeur" },
  { change: "Un texte ou un style", review: "Une simple relecture" },
] as const

const breakingCases = [
  { label: "Double-clic", text: "Un double-clic sur « Enregistrer », ou un retour arrière au milieu du formulaire." },
  { label: "Accents", text: "« Œuvre », « d'Yvoire », « Dupré » : les accents, les ligatures et les deux sortes d'apostrophes." },
  { label: "Minuit", text: "Minuit à Paris, quand le serveur vit à l'heure universelle." },
  { label: "Zéro résultat", text: "Zéro résultat, ou une division par zéro qui affiche un faux chiffre sans erreur." },
  { label: "Deux onglets", text: "Deux onglets ouverts sur la même fiche." },
  { label: "Curieux", text: "L'identifiant d'un autre client tapé à la main dans l'adresse." },
] as const

const safeguards = [
  "Aucun e-mail ne part d'un poste de développement, même « juste pour essayer ».",
  "Les tâches planifiées y sont coupées.",
  "Rien ne s'écrit dans les données de production sans demande explicite.",
  "Un script refuse les commandes destructrices avant qu'elles ne s'exécutent.",
  "Les mots de passe et les clés restent hors du code.",
] as const

const linkClass =
  "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"

const examples: readonly { readonly slug: string; readonly title: string; readonly text: string }[] = [
  {
    slug: "vauvel",
    title: "Vauvel",
    text: "Une page vise une seule recherche Google, et deux pages ne visent jamais la même. Si un titre d'article dépasse la longueur prévue, le site refuse de se construire.",
  },
  {
    slug: "oya",
    title: "OYA",
    text: "La boutique et l'outil d'expédition partagent des fichiers : prix, produits, paiement. Au moindre écart entre les deux, le déploiement s'arrête.",
  },
  {
    slug: "sparkhub",
    title: "SparkHub",
    text: "L'outil de suivi que j'ai construit pour mes projets. Claude y lit les demandes et leurs captures, et une demande ne passe en relecture qu'une fois la correction prouvée.",
  },
  {
    slug: "multi-gmail",
    title: "Multi-Gmail",
    text: "Quand un outil me manque, je le fabrique. Celui-ci donne à Claude l'accès à plusieurs boîtes, avec un niveau de permission pour chacune.",
  },
]

const projectImages = new Map(getAllProjects().map(({ slug, image }) => [slug, image]))

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="mt-28 sm:mt-36">
      <h2 className="titre-section max-w-3xl">{title}</h2>
      {children}
    </section>
  )
}

function Text({ children }: { readonly children: ReactNode }) {
  return <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/80">{children}</p>
}

function More({ label = "En savoir plus", children }: { readonly label?: string; readonly children: ReactNode }) {
  return (
    <details className="mt-3 max-w-2xl">
      <summary className="flex min-h-11 w-fit cursor-pointer items-center text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
        {label}
      </summary>
      <div className="space-y-4 pt-2 text-lg leading-relaxed text-foreground/80">{children}</div>
    </details>
  )
}

function TitledItem({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <>
      <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      <p className="mt-1 leading-relaxed text-foreground/80">{children}</p>
    </>
  )
}

const howTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "@id": "https://louisdecaumont.fr/methode#etapes",
  name: "Développer un site ou une application avec des agents IA",
  inLanguage: "fr",
  url: "https://louisdecaumont.fr/methode",
  author: { "@id": "https://louisdecaumont.fr/#louis" },
  step: steps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.title,
    text: "more" in step ? `${step.short} ${step.more}` : step.short,
  })),
}

export function MethodPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <PageHero
        visual={<Vignette name="team" className="absolute top-14 right-0 -z-[5] h-[46%] mask-b-from-75% md:mask-none md:top-0 md:h-full md:w-[54%]!" />}
        title={<>Développer <br />avec des <br />agents IA</>}
        breadcrumb={[{ label: "Méthode" }]}
      >
        <p>
          Un agent IA se trompe avec le même aplomb qu&apos;il a raison. J&apos;ai donc construit une méthode autour.
        </p>
      </PageHero>
      <div className="mx-auto max-w-7xl px-6 pb-28">
      <Section title="Six étapes, de la demande à la mise en ligne">
        <ol className="mt-10 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title}>
              {step.vignette === "release" ? (
                <ReleaseVignette className="aspect-[4/3]" />
              ) : (
                <Vignette name={step.vignette} className="aspect-[4/3]" />
              )}
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">{step.title}</h3>
            </li>
          ))}
        </ol>
        <More label="Comment se déroule un développement avec des agents IA ?">
          <dl className="space-y-5">
            {steps.map((step) => (
              <div key={step.title}>
                <dt className="font-semibold text-foreground">{step.title}</dt>
                <dd>
                  {step.short} {"more" in step && step.more}
                </dd>
              </div>
            ))}
          </dl>
        </More>
      </Section>

      <Section title="Trois agents relisent le code écrit par l'IA">
        <ul className="mt-6 grid gap-x-12 gap-y-14 md:grid-cols-3">
          {reviewers.map((reviewer, index) => (
            <li key={reviewer.title}>
              <Vignette name={portraits[index]} className="aspect-[4/3] mask-b-from-70%" />
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">{reviewer.title}</h3>
            </li>
          ))}
        </ul>
        <More label="Qui relit le code généré par une IA ?">
          <p>Celui qui a écrit le code est mal placé pour en voir les défauts. C&apos;est vrai aussi pour une IA.</p>
          <dl className="space-y-4">
            {reviewers.map((reviewer) => (
              <div key={reviewer.title}>
                <dt className="font-semibold text-foreground">{reviewer.title}</dt>
                <dd>{reviewer.text}</dd>
              </div>
            ))}
          </dl>
          <dl className="space-y-4">
            {reviewLevels.map((level) => (
              <div key={level.change}>
                <dt>{level.change}</dt>
                <dd className="font-semibold text-foreground">{level.review}</dd>
              </div>
            ))}
          </dl>
        </More>
      </Section>

      <Section title="Des tests écrits pour casser le code">
        <div className="mt-8">
          <HammerVignette cases={breakingCases} hint="Choisissez une épreuve, le marteau s'en charge." />
        </div>
        <More label="Comment tester du code généré par une IA ?">
          <p>
            Le dépôt du Carnet en Ligne compte plus de 4 000 fichiers de tests. Plus de 1 200 ont été écrits
            uniquement pour faire échouer le code.
          </p>
          <p>
            Un test qui passe du premier coup ne prouve rien. On abîme alors le code exprès, et on vérifie que le
            test tombe.
          </p>
        </More>
      </Section>

      <section className="mt-28 grid items-center gap-x-14 gap-y-8 sm:mt-36 lg:grid-cols-[1fr_1.25fr]">
        <Vignette name="padlock" className="mx-auto aspect-square max-w-md" />
        <div>
          <h2 className="titre-section">Ce que les agents IA n&apos;ont pas le droit de faire</h2>
          <More label="Quels garde-fous pour un agent IA ?">
            <ul className="ml-6 list-disc space-y-3">
              {safeguards.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </More>
        </div>
      </section>

      <section className="mt-28 grid items-center gap-x-14 gap-y-8 sm:mt-36 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h2 className="titre-section">Des règles de code écrites, dans chaque projet</h2>
          <More label="Quelles règles donner à un agent IA ?">
            <p>
              Chaque dépôt contient un fichier de règles que l&apos;agent lit avant de commencer. Quand un bug arrive en
              production, il devient une règle, pour ne pas revenir.
            </p>
            <ul className="space-y-6">
              {rules.map((rule) => (
                <li key={rule.title}>
                  <TitledItem title={rule.title}>{rule.text}</TitledItem>
                </li>
              ))}
            </ul>
            <p>
              Sur{" "}
              <Link href="/projets/le-carnet-en-ligne" className={linkClass}>
                Le Carnet en Ligne
              </Link>
              , une vingtaine de documents décrivent aussi chaque fonction : où est le code, comment il marche, quels
              pièges éviter. Si la fonction change, son document change le même jour.
            </p>
          </More>
        </div>
        <Vignette name="rules" className="mx-auto aspect-square max-w-md max-lg:row-start-1" />
      </section>

      <Section title="Quatre projets développés ainsi">
        <ul className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {examples.map(({ slug, title, text }) => (
            <li key={slug}>
              <Link href={`/projets/${slug}`} className="group block">
                <Image
                  src={projectImages.get(slug) ?? "/og-image.png"}
                  alt={`Aperçu du projet ${title}`}
                  width={1280}
                  height={800}
                  sizes="(max-width: 640px) 100vw, 600px"
                  className="aspect-[16/10] w-full rounded-xl object-cover object-top"
                />
                <h3 className="mt-5 text-2xl font-semibold tracking-tight underline-offset-4 group-hover:underline">{title}</h3>
              </Link>
              <p className="mt-2 text-lg leading-relaxed text-foreground/80">{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ce que ça change pour votre site">
        <Text>
          Le rythme d&apos;une petite équipe, une seule personne à qui parler, et un code qui reste à vous.
        </Text>
        <Link
          href="/contact"
          className={`mt-8 ${buttonClass}`}
        >
          Me décrire votre projet
        </Link>
      </Section>
      </div>
    </>
  )
}
