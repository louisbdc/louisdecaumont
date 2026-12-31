import { BlogSection } from "@/components/blog-section"
import { ContactSection } from "@/components/contact-section"
import { DeviceIntro } from "@/components/device-intro"
import { plainIntroScript } from "@/lib/fast-graphics"
import { FaqSection } from "@/components/faq-section"
import { HeaderPreview } from "@/components/header"
import { Hero } from "@/components/hero"
import { JourneySection } from "@/components/journey-section"
import { MethodSection } from "@/components/method-section"
import { SelectedProjects } from "@/components/selected-projects"
import { ServicesSection } from "@/components/services-section"
import type { Locale } from "@/i18n/config"
import { headerProps } from "@/i18n/menus"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function HomePage({ locale }: { readonly locale: Locale }) {
  const { home, reviewers, service } = getUi(locale)
  const { introLabel, enter, orScroll, methodTitle, methodText, methodEnd, methodButton } = home
  return (
    <>
      <DeviceIntro text={{ introLabel, enter, orScroll }}>
        <HeaderPreview links={headerProps(locale).links} />
        <Hero locale={locale} />
      </DeviceIntro>
      <script dangerouslySetInnerHTML={{ __html: plainIntroScript }} />
      <SelectedProjects locale={locale} />
      <ServicesSection locale={locale} />
      <JourneySection locale={locale} />
      <MethodSection
        text={{ methodTitle, methodText, methodEnd, methodButton }}
        reviewers={reviewers}
        href={requirePath(locale, "methode")}
      />
      <BlogSection locale={locale} />
      <FaqSection items={home.faq} title={service.faqTitle} className="mx-auto max-w-7xl px-6 py-24 sm:py-32" />
      <ContactSection locale={locale} />
    </>
  )
}
