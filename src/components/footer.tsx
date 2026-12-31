import type { ReactNode } from "react"
import Link from "next/link"
import { CookieSettingsButton } from "@/components/cookie-settings-button"
import { getAllPosts } from "@/lib/blog"

const pages = [
  { href: "/projets", label: "Projets" },
  { href: "/methode", label: "Méthode" },
  { href: "/a-propos", label: "À propos" },
  { href: "/blog", label: "Blog" },
  { href: "/projets/diskovery", label: "Diskovery pour macOS" },
  { href: "/contact", label: "Contact" },
] as const

const services = [
  { href: "/creation-site-internet-lyon", label: "Création de site à Lyon" },
  { href: "/modelisation-3d", label: "Modélisation et animation 3D" },
  { href: "/modelisation-3d-maison", label: "Modélisation 3D de maison" },
  { href: "/visite-virtuelle-immobilier", label: "Visite virtuelle immobilière" },
  { href: "/site-internet-architecte", label: "Site internet d'architecte" },
  { href: "/configurateur-3d", label: "Configurateur 3D" },
] as const

const profiles = [
  { href: "https://github.com/louisbdc", label: "GitHub" },
  { href: "https://linkedin.com/in/louis-de-caumont", label: "LinkedIn" },
] as const

const RECENT_POSTS = 4
const linkClass = "inline-block py-2 text-muted-foreground transition-colors hover:text-foreground"

function Column({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-semibold text-foreground">{title}</h2>
      <ul>{children}</ul>
    </div>
  )
}

function LinkItems({ links }: { readonly links: readonly { readonly href: string; readonly label: string }[] }) {
  return links.map(({ href, label }) => (
    <li key={href}>
      <Link href={href} className={linkClass}>
        {label}
      </Link>
    </li>
  ))
}

export function Footer() {
  const posts = getAllPosts()
    .slice(0, RECENT_POSTS)
    .map((post) => ({ href: `/blog/${post.slug}`, label: post.seoTitle ?? post.title }))

  return (
    <footer className="relative z-10 bg-card">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-x-12 gap-y-12 py-16 sm:grid-cols-2 sm:py-20 lg:grid-cols-[1.5fr_0.8fr_1.1fr_1.4fr]">
          <div>
            <p className="text-xl font-semibold tracking-tight text-foreground">Louis de Caumont</p>
            <p className="mt-3 max-w-64 leading-relaxed text-muted-foreground">
              Développeur web et mobile freelance à Lyon.
            </p>
            <a
              href="tel:+33769836782"
              className="mt-4 block w-fit py-2 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
            >
              07 69 83 67 82
            </a>
            <a
              href="mailto:l2caumont@gmail.com"
              className="block w-fit py-2 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
            >
              l2caumont@gmail.com
            </a>
            <ul className="mt-1 flex gap-6">
              {profiles.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Column title="Site">
            <LinkItems links={pages} />
          </Column>
          <Column title="Services">
            <LinkItems links={services} />
          </Column>
          <Column title="Derniers articles">
            <LinkItems links={posts} />
          </Column>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-8 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Louis de Caumont</p>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link href="/mentions-legales" className={linkClass}>
              Mentions légales
            </Link>
            <Link href="/confidentialite" className={linkClass}>
              Confidentialité
            </Link>
            <Link href="/conditions" className={linkClass}>
              Conditions
            </Link>
            <CookieSettingsButton />
          </div>
        </div>
      </div>
    </footer>
  )
}
