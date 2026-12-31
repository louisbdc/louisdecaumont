import type { FAQ } from "@/lib/blog"

export function BlogFAQ({ faqs, title }: Readonly<{ faqs: readonly FAQ[]; title: string }>) {
  if (faqs.length === 0) return null

  return (
    <section className="mt-12">
      <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
      <div className="space-y-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-xl bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 px-6 py-5 text-lg font-medium text-foreground">
              {faq.question}
              <span
                aria-hidden="true"
                className="text-2xl font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="px-6 pb-6 leading-relaxed text-foreground/80">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
