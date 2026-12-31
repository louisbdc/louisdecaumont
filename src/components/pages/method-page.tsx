import type { ReactNode } from "react"
import Link from "next/link"
import { PageHero } from "@/components/page-hero"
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
    title: "Cadrer",
    text: "Je précise ce qui doit changer, pour qui, et à quoi on verra que c'est réussi.",
  },
  {
    title: "Découper",
    text: "Une demande devient plusieurs petites tâches. Chacune a son agent, sa branche et sa copie du projet. Deux agents ne touchent jamais les mêmes fichiers en même temps.",
  },
  {
    title: "Coder et tester",
    text: "L'agent écrit le code et ses tests, puis lance ceux qui concernent son changement.",
  },
  {
    title: "Relire",
    text: "D'autres agents, qui n'ont pas écrit ce code, cherchent ce qui cloche. Chaque défaut signalé est vérifié avant d'être corrigé.",
  },
  {
    title: "Voir fonctionner",
    text: "Le vrai parcours est joué dans l'application : ordinateur, téléphone, écran vide, accès refusé. Une page peut répondre sans erreur et être vide.",
  },
  {
    title: "Mettre en ligne",
    text: "Ce qui est validé rejoint une version de préparation. La mise en ligne, elle, attend toujours une décision humaine.",
  },
] as const

const reviewLevels = [
  { change: "Droits d'accès, paiement, données personnelles, e-mails, suppression", review: "Les trois" },
  { change: "Un écran ou un comportement qui change", review: "Critique et testeur" },
  { change: "Un texte ou un style", review: "Une simple relecture" },
] as const

const breakingCases = [
  "Zéro résultat, ou une division par zéro qui affiche un faux chiffre sans erreur.",
  "« Œuvre », « d'Yvoire », « Dupré » : les accents, les ligatures et les deux sortes d'apostrophes.",
  "Minuit à Paris, quand le serveur vit à l'heure universelle.",
  "Un double-clic sur « Enregistrer », ou un retour arrière au milieu du formulaire.",
  "Deux onglets ouverts sur la même fiche.",
  "L'identifiant d'un autre client tapé à la main dans l'adresse.",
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

const examples: readonly { readonly href: string; readonly title: string; readonly text: string }[] = [
  {
    href: "/projets/vauvel",
    title: "Vauvel",
    text: "Une page vise une seule recherche Google, et deux pages ne visent jamais la même. Si un titre d'article dépasse la longueur prévue, le site refuse de se construire.",
  },
  {
    href: "/projets/oya",
    title: "OYA",
    text: "La boutique et l'outil d'expédition partagent des fichiers : prix, produits, paiement. Au moindre écart entre les deux, le déploiement s'arrête.",
  },
  {
    href: "/projets/sparkhub",
    title: "SparkHub",
    text: "L'outil de suivi que j'ai construit pour mes clients. Claude y lit les demandes et leurs captures, et une demande ne passe en relecture qu'une fois la correction prouvée.",
  },
  {
    href: "/projets/multi-gmail",
    title: "Multi-Gmail",
    text: "Quand un outil me manque, je le fabrique. Celui-ci donne à Claude l'accès à plusieurs boîtes, avec un niveau de permission pour chacune.",
  },
]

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

function BulletList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-6 ml-6 max-w-2xl list-disc space-y-3 text-lg leading-relaxed text-foreground/80">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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

export function MethodPage() {
  return (
    <>
      <PageHero
        image="methode"
        title="L'IA écrit vite. Mon travail est de m'assurer que c'est juste."
        breadcrumb={[{ label: "Méthode" }]}
      >
        <p>
          Je développe tous les jours avec des agents IA, surtout Claude. C&apos;est ce qui me permet de mener
          seul un site, son serveur et ses applications mobiles. Mais un agent se trompe avec le même aplomb
          qu&apos;il a raison. J&apos;ai donc construit une méthode autour, projet après projet.
        </p>
      </PageHero>
      <div className="mx-auto max-w-7xl px-6 pb-28">
      <Section title="Des règles écrites, dans chaque projet">
        <Text>
          Chaque dépôt contient un fichier de règles que l&apos;agent lit avant de commencer. Les quatre
          premières se retrouvent presque partout.
        </Text>
        <ul className="mt-8 grid gap-x-12 gap-y-8 rounded-lg bg-muted p-6 sm:grid-cols-2 sm:p-10">
          {rules.map((rule) => (
            <li key={rule.title}>
              <TitledItem title={rule.title}>{rule.text}</TitledItem>
            </li>
          ))}
        </ul>
        <Text>
          Le reste s&apos;apprend en route. Quand un bug arrive en production, il devient une règle, pour ne pas
          revenir. Sur{" "}
          <Link href="/projets/le-carnet-en-ligne" className={linkClass}>
            Le Carnet en Ligne
          </Link>
          , une vingtaine de documents décrivent aussi chaque fonction : où est le code, comment il marche, quels
          pièges éviter. Si la fonction change, son document change le même jour.
        </Text>
      </Section>

      <Section title="Le trajet d'une demande">
        <ol className="mt-8 space-y-7">
          {steps.map((step) => (
            <li key={step.title} className="grid gap-1 md:grid-cols-[220px_1fr] md:gap-12">
              <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="max-w-2xl text-lg leading-relaxed text-foreground/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Trois relecteurs, selon le risque">
        <Text>Celui qui a écrit le code est mal placé pour en voir les défauts. C&apos;est vrai aussi pour une IA.</Text>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {reviewers.map((reviewer) => (
            <li key={reviewer.title}>
              <TitledItem title={reviewer.title}>{reviewer.text}</TitledItem>
            </li>
          ))}
        </ul>
        <table className="mt-10 w-full overflow-hidden rounded-lg bg-muted text-left">
          <thead>
            <tr>
              <th scope="col" className="px-5 pt-5 pb-2 font-medium text-muted-foreground">Ce qui change</th>
              <th scope="col" className="px-5 pt-5 pb-2 font-medium text-muted-foreground">Qui relit</th>
            </tr>
          </thead>
          <tbody>
            {reviewLevels.map((level) => (
              <tr key={level.change} className="align-top last:*:pb-5">
                <td className="px-5 py-2.5 leading-relaxed text-foreground">{level.change}</td>
                <td className="px-5 py-2.5 font-semibold leading-relaxed text-foreground">{level.review}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Des tests écrits pour casser">
        <Text>
          Le dépôt du Carnet en Ligne compte plus de 4 000 fichiers de tests. Plus de 1 200 ont été écrits
          uniquement pour faire échouer le code. Quelques cas qui reviennent :
        </Text>
        <BulletList items={breakingCases} />
        <Text>
          Un test qui passe du premier coup ne prouve rien. On abîme alors le code exprès, et on vérifie que le
          test tombe.
        </Text>
      </Section>

      <Section title="Ce que les agents n'ont pas le droit de faire">
        <Text>Sur un site avec de vrais membres et de vrais paiements, la vitesse ne vaut rien sans garde-fous.</Text>
        <BulletList items={safeguards} />
      </Section>

      <Section title="La même exigence, adaptée à chaque projet">
        <ul className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {examples.map((example) => (
            <li key={example.href}>
              <h3 className="text-xl font-semibold">
                <Link href={example.href} className={linkClass}>
                  {example.title}
                </Link>
              </h3>
              <p className="mt-2 leading-relaxed text-foreground/80">{example.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ce que ça change pour vous">
        <Text>
          Vous avancez au rythme d&apos;une petite équipe, avec une seule personne à qui parler. Je choisis quoi
          construire, je vérifie ce qui sort, et je réponds du résultat. Le code et sa documentation restent à
          vous, dans un état qu&apos;un autre développeur peut reprendre.
        </Text>
        <Link
          href="/contact"
          className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Me décrire votre projet
        </Link>
      </Section>
      </div>
    </>
  )
}
