import { JsonLd } from "@/components/json-ld"
import type { FAQ } from "@/lib/blog"

/** Un prix ou un point d'interrogation ne passe pas seul à la ligne. */
const keepTogether = (text: string) => text.replace(/ (?=€|\?|:|\d{3}\b)/g, "\u00a0")

/** Questions repliées, avec les données structurées que lisent Google et les IA. */
export function FaqSection({
  items,
  title = "Vos questions",
  className = "",
}: {
  readonly items: readonly FAQ[]
  readonly title?: string
  readonly className?: string
}) {
  return (
    <section className={className}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <h2 className="titre-section">{title}</h2>
      <div className="mt-10 max-w-4xl space-y-3">
        {items.map((item) => (
          <details key={item.question} className="group rounded-xl bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 p-6 text-xl font-semibold">
              {keepTogether(item.question)}
              <span
                aria-hidden="true"
                className="text-2xl font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-3xl px-6 pb-7 text-lg leading-relaxed text-foreground/80">{keepTogether(item.answer)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
