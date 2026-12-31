import { PageHero } from "@/components/page-hero"
import { ContactPage } from "@/components/pages/contact-page"
import type { Locale } from "@/i18n/config"
import { getUi } from "@/i18n/ui"

/** Tête de page préparée par le serveur, formulaire interactif dessous. */
export function ContactScreen({ locale }: { readonly locale: Locale }) {
  const { contactPage: text, nav } = getUi(locale)
  return (
    <ContactPage
      text={text}
      hero={
        <PageHero compact image="contact" title={text.title} breadcrumb={[{ label: nav.contact }]} locale={locale}>
          <p>{text.text}</p>
        </PageHero>
      }
    />
  )
}
