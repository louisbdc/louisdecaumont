import { BlogArticle } from "@/components/blog-article"
import { SITE_URL, type Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import type { BlogPost } from "@/lib/blog"

export function PostPage({ post, locale }: { readonly post: BlogPost; readonly locale: Locale }) {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    inLanguage: locale,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#louis`,
      name: "Louis de Caumont",
      url: `${SITE_URL}${requirePath(locale, "a-propos")}`,
    },
    image: `https://louisdecaumont.fr${post.cover ?? "/og-image.png"}`,
    publisher: {
      "@type": "Organization",
      name: "Louis de Caumont",
      logo: {
        "@type": "ImageObject",
        url: "https://louisdecaumont.fr/logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}${post.path}`,
    },
  }

  const schemas: Record<string, unknown>[] = [articleJsonLd]

  if (post.faq.length > 0) {
    const faqJsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    }
    schemas.push(faqJsonLd)
  }

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={`schema-${schema["@type"]}-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <BlogArticle post={post} locale={locale} />
    </>
  )
}
