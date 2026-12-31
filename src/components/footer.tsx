import Link from "next/link"
import { CookieSettingsButton } from "@/components/cookie-settings-button"
import { getAllPosts } from "@/lib/blog"

const footerLinkClass =
  "text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"

const Separator = () => <span className="text-muted-foreground/30">|</span>

export function Footer() {
  const currentYear = new Date().getFullYear()
  const recentPosts = getAllPosts().slice(0, 3)

  return (
    <footer className="relative z-10 py-14">
      <div className="mx-auto flex max-w-7xl flex-col px-6 gap-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="mb-3 text-sm font-semibold text-foreground">
              Louis de Caumont
            </p>
            <p className="text-sm text-muted-foreground">
              Développeur web freelance à Lyon.
              <br />
              Sites, boutiques et applications.
            </p>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-foreground">Site</p>
            <ul className="flex flex-col gap-2">
              <li>
                <Link href="/projets" className={footerLinkClass}>
                  Projets
                </Link>
              </li>
              <li>
                <Link href="/projets/diskovery" className={footerLinkClass}>
                  Diskovery pour macOS
                </Link>
              </li>
              <li>
                <Link href="/methode" className={footerLinkClass}>
                  Méthode
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className={footerLinkClass}>
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/creation-site-internet-lyon" className={footerLinkClass}>
                  Création de site à Lyon
                </Link>
              </li>
              <li>
                <Link href="/modelisation-3d-maison" className={footerLinkClass}>
                  Modélisation 3D de maison
                </Link>
              </li>
              <li>
                <Link href="/visite-virtuelle-immobilier" className={footerLinkClass}>
                  Visite virtuelle immobilier
                </Link>
              </li>
              <li>
                <Link href="/site-internet-architecte" className={footerLinkClass}>
                  Site internet d&apos;architecte
                </Link>
              </li>
              <li>
                <Link href="/configurateur-3d" className={footerLinkClass}>
                  Configurateur 3D
                </Link>
              </li>
              <li>
                <Link href="/blog" className={footerLinkClass}>
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className={footerLinkClass}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-foreground">
              Derniers articles
            </p>
            <ul className="flex flex-col gap-2">
              {recentPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={footerLinkClass}
                  >
                    {post.seoTitle ?? post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-foreground">Contact</p>
            <ul className="flex flex-col gap-2">
              <li>
                <a
                  href="mailto:l2caumont@gmail.com"
                  className={footerLinkClass}
                >
                  l2caumont@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/louisbdc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClass}
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/louis-de-caumont"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClass}
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} Louis de Caumont. Tous droits réservés.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/mentions-legales" className={footerLinkClass}>
              Mentions légales & Privacy Policy
            </Link>
            <Separator />
            <CookieSettingsButton />
            <Separator />
            <p className="text-sm text-muted-foreground">
              Fait avec Next.js & Tailwind CSS
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
