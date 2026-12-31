import type { Metadata } from "next"
import { Schibsted_Grotesk } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import { IDENTITY } from "@/lib/identity"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CookieConsent } from "@/components/cookie-consent"

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://louisdecaumont.fr"),
  title: "Louis de Caumont, développeur web et mobile à Lyon",
  description:
    "Développeur web et mobile à Lyon. Sites, boutiques en ligne et applications : pourquoi chaque projet existe, et ce que j'y ai fait.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Louis de Caumont, développeur web et mobile à Lyon",
    description:
      "Développeur web et mobile à Lyon. Sites, boutiques en ligne et applications : pourquoi chaque projet existe, et ce que j'y ai fait.",
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Louis de Caumont — Développeur Full-Stack",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Louis de Caumont, développeur web et mobile à Lyon",
    description:
      "Développeur web et mobile à Lyon. Sites, boutiques en ligne et applications : pourquoi chaque projet existe, et ce que j'y ai fait.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Louis de Caumont — Développeur Full-Stack",
      },
    ],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "96x96", type: "image/x-icon" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${schibsted.variable} h-full antialiased`}>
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
              jobTitle: "Développeur web et mobile freelance",
              description: IDENTITY,
              email: "l2caumont@gmail.com",
              worksFor: { "@id": "https://louisdecaumont.fr/#service" },
              alumniOf: { "@type": "EducationalOrganization", name: "Epitech Lyon", url: "https://www.epitech.eu" },
              hasCredential: {
                "@type": "EducationalOccupationalCredential",
                name: "Expert en ingénierie logicielle, RNCP niveau 7 (bac +5)",
                credentialCategory: "Titre professionnel",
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
              url: "https://louisdecaumont.fr",
              description:
                "Louis de Caumont, développeur web freelance à Lyon. Création de sites performants sur mesure.",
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
              name: "Louis de Caumont, développeur web freelance",
              description: IDENTITY,
              url: "https://louisdecaumont.fr",
              image: "https://louisdecaumont.fr/og-image.png",
              email: "l2caumont@gmail.com",
              telephone: "+33769836782",
              logo: "https://louisdecaumont.fr/logo.png",
              identifier: { "@type": "PropertyValue", propertyID: "SIRET", value: "92985203600011" },
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "Demande de devis",
                telephone: "+33769836782",
                email: "l2caumont@gmail.com",
                url: "https://louisdecaumont.fr/contact",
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
              serviceType: [
                "Développement web",
                "Création de site internet",
                "Site vitrine",
                "Site e-commerce",
                "Application web SaaS",
                "Développement Next.js",
                "Développement React",
                "Modélisation 3D",
                "Animation 3D pour site web",
                "Modélisation 3D de maison",
                "Visite virtuelle immobilière",
                "Configurateur 3D",
                "Référencement naturel SEO",
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Services de développement web",
                itemListElement: [
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Site vitrine sur mesure",
                      description:
                        "Site vitrine en Next.js avec design Figma, SEO technique et déploiement Vercel.",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Application web et SaaS",
                      description:
                        "Plateformes SaaS sur mesure : architecture, API, dashboard, authentification.",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Refonte de site web",
                      description:
                        "Migration de WordPress vers Next.js pour gagner en performance, sécurité et SEO.",
                    },
                  },
                ],
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
          <Header />
          <main id="main-content" className="relative z-10 flex-1">{children}</main>
          <Footer />
        <CookieConsent />
      </body>
    </html>
  )
}
