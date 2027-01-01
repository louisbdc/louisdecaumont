import Link from "next/link"
import { Breadcrumb } from "@/components/breadcrumb"

interface TextPageProps {
  readonly title: string
  readonly intro: string
  readonly updated: string
  readonly sections: readonly { readonly title: string; readonly text: string }[]
}

/** Page d'information : un titre, une phrase, puis des règles courtes. */
export function TextPage({ title, intro, updated, sections }: TextPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
      <Breadcrumb items={[{ label: title }]} />
      <h1 className="titre-section">{title}</h1>
      <p className="mt-6 text-lg leading-relaxed text-foreground/80">{intro}</p>
      <div className="mt-14 space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
            <p className="mt-2 text-lg leading-relaxed text-foreground/80">{section.text}</p>
          </section>
        ))}
      </div>
      <p className="mt-14 text-lg text-foreground/80">
        Une question ?{" "}
        <Link href="/contact" className="font-medium text-foreground underline underline-offset-4">
          Écrivez-moi
        </Link>
        . Dernière mise à jour : {updated}.
      </p>
    </div>
  )
}
