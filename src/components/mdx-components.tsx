import Link from "next/link"
import type { Locale } from "@/i18n/config"
import { localizeHref } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

const mdxComponents = {
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mt-16 mb-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-8 mb-3 text-xl font-semibold tracking-tight text-foreground"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-4 leading-relaxed text-foreground/80" {...props} />
  ),
  a: ({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const isExternal = href?.startsWith("http")
    if (isExternal) {
      return (
        <a
          href={href}
          className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        />
      )
    }
    // Un fichier n'est pas une page : Link essaierait de le précharger.
    if (href?.startsWith("/downloads/")) {
      return (
        <a
          href={href}
          download
          className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
          {...props}
        />
      )
    }
    return (
      <Link
        href={href ?? "#"}
        className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-200 hover:decoration-foreground"
        {...props}
      />
    )
  },
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-6 ml-6 list-disc space-y-2" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-6 ml-6 list-decimal space-y-2" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed text-foreground/80" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-6 border-l-4 border-foreground/20 pl-6 italic text-foreground/70"
      {...props}
    />
  ),
  hr: () => <hr className="my-10 border-border" />,
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-secondary" {...props} />
  ),
  th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="px-4 py-3 text-left font-semibold text-foreground"
      {...props}
    />
  ),
  td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border-t border-border px-4 py-3 text-foreground/80"
      {...props}
    />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="rounded-md bg-secondary px-1.5 py-0.5 text-sm font-mono text-foreground"
      {...props}
    />
  ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      className="my-6 overflow-x-auto rounded-xl bg-muted p-4 text-sm text-foreground"
      {...props}
    />
  ),
}

type AnchorProps = React.AnchorHTMLAttributes<HTMLAnchorElement>

/** Les textes traduits gardent les adresses françaises : elles sont traduites ici, et un lien sans traduction devient du texte. */
export function localizedLink(locale: Locale) {
  return function LocalizedLink({ href = "#", children, ...props }: AnchorProps) {
    const target = localizeHref(locale, href)
    if (!target) return <>{children}</>
    return (
      <mdxComponents.a href={target} {...props}>
        {children}
      </mdxComponents.a>
    )
  }
}

/** Mise en forme d'un article dans une langue. */
export function articleComponents(locale: Locale) {
  return {
    ...mdxComponents,
    a: localizedLink(locale),
    table: (props: React.HTMLAttributes<HTMLTableElement>) => (
      <div
        className="my-6 overflow-x-auto rounded-xl border border-border"
        role="region"
        aria-label={getUi(locale).post.table}
        tabIndex={0}
      >
        <table className="w-full text-sm" {...props} />
      </div>
    ),
  }
}
