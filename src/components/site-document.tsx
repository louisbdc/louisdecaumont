import type { ReactNode } from "react"
import { Schibsted_Grotesk } from "next/font/google"
import Script from "next/script"
import { CookieConsent } from "@/components/cookie-consent"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { SITE_URL, type Locale } from "@/i18n/config"
import { headerProps } from "@/i18n/menus"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
})

/** Le document commun à toutes les langues : police, mesure d'audience, données structurées, en-tête et pied de page. */
export function SiteDocument({ locale, children }: { readonly locale: Locale; readonly children: ReactNode }) {
  const ui = getUi(locale)
  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${schibsted.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied'
              });
            `,
          }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-RB71B6FRPL"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`gtag('js', new Date()); gtag('config', 'G-RB71B6FRPL');`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "@id": "https://louisdecaumont.fr/#louis",
              name: "Louis de Caumont",
              jobTitle: ui.jobTitle,
              description: ui.identity,
              email: "l2caumont@gmail.com",
              worksFor: { "@id": "https://louisdecaumont.fr/#service" },
              alumniOf: { "@type": "EducationalOrganization", name: "Epitech Lyon", url: "https://www.epitech.eu" },
              hasCredential: {
                "@type": "EducationalOccupationalCredential",
                name: "Expert en ingénierie logicielle, RNCP niveau 7 (bac +5)",
                credentialCategory: "degree",
              },
              url: "https://louisdecaumont.fr",
              image: "https://louisdecaumont.fr/louis-de-caumont-2026.webp",
              sameAs: [
                "https://github.com/louisbdc",
                "https://linkedin.com/in/louis-de-caumont",
              ],
              knowsAbout: [
                "Next.js",
                "React",
                "Flutter",
                "Three.js",
                "Modélisation 3D",
                "Référencement naturel",
                "Développement avec des agents IA",
                "Claude Code",
                "TypeScript",
                "Node.js",
                "C",
                "C++",
                "Python",
              ],
              address: {
                "@type": "PostalAddress",
                addressLocality: "Lyon",
                addressCountry: "FR",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Louis de Caumont",
              url: `${SITE_URL}${requirePath(locale, "")}`,
              inLanguage: locale,
              description: ui.home.metaDescription,
              publisher: { "@id": "https://louisdecaumont.fr/#louis" },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              "@id": "https://louisdecaumont.fr/#service",
              name: "Louis de Caumont",
              description: ui.identity,
              url: "https://louisdecaumont.fr",
              image: "https://louisdecaumont.fr/og-image.png",
              email: "l2caumont@gmail.com",
              telephone: "+33769836782",
              logo: "https://louisdecaumont.fr/logo.png",
              identifier: { "@type": "PropertyValue", propertyID: "SIRET", value: "92985203600011" },
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "sales",
                telephone: "+33769836782",
                email: "l2caumont@gmail.com",
                url: `${SITE_URL}${requirePath(locale, "contact")}`,
                availableLanguage: "French",
              },
              priceRange: "€€-€€€",
              currenciesAccepted: "EUR",
              areaServed: [
                { "@type": "City", name: "Lyon" },
                { "@type": "Country", name: "France" },
              ],
              address: {
                "@type": "PostalAddress",
                addressLocality: "Lyon",
                addressRegion: "Auvergne-Rhône-Alpes",
                addressCountry: "FR",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 45.764043,
                longitude: 4.835659,
              },
              founder: { "@id": "https://louisdecaumont.fr/#louis" },
              serviceType: Object.values(ui.services),
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: ui.footer.services,
                itemListElement: ui.offers.map((offer) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: offer.title, description: offer.description },
                })),
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Header {...headerProps(locale)} />
        <main id="main-content" className="relative z-10 flex-1">
          {children}
        </main>
        <Footer locale={locale} />
        <CookieConsent text={ui.cookies} privacyHref={requirePath(locale, "confidentialite")} />
      </body>
    </html>
  )
}
