"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

const navLinks = [
  { href: "/projets", label: "Projets" },
  { href: "/methode", label: "Méthode" },
  { href: "/a-propos", label: "À propos" },
  { href: "/creation-site-internet-lyon", label: "Création de site" },
  { href: "/modelisation-3d-maison", label: "Maquettes 3D" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement>(null)
  const [onLight, setOnLight] = useState(pathname === "/")

  // L'en-tête prend la couleur de la surface qui passe dessous : écran allumé ou pièce noire.
  useEffect(() => {
    const update = () => {
      const line = (headerRef.current?.offsetHeight ?? 0) / 2
      const surfaces = Array.from(document.querySelectorAll("main .clair"))
      setOnLight(
        surfaces.some((surface) => {
          const { top, bottom } = surface.getBoundingClientRect()
          return top <= line && bottom > line
        }),
      )
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [menuOpen])

  const links = navLinks.map(({ href, label }) => {
    const isActive = pathname === href || pathname.startsWith(`${href}/`)
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={isActive ? "page" : undefined}
          onClick={() => setMenuOpen(false)}
          className={`flex min-h-11 items-center underline-offset-8 hover:text-foreground ${
            isActive ? "text-foreground underline decoration-primary decoration-2" : "text-muted-foreground"
          }`}
        >
          {label}
        </Link>
      </li>
    )
  })

  return (
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 bg-background ${onLight ? "clair" : ""}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu principal
      </a>
      <nav aria-label="Menu principal" className="mx-auto max-w-7xl px-6 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center text-lg font-semibold text-foreground">
            Louis de Caumont
          </Link>
          <ul className="hidden gap-6 lg:flex">{links}</ul>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center text-foreground lg:hidden"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        <ul id="mobile-menu" hidden={!menuOpen} className="pt-2 pb-4 text-lg lg:hidden">
          {links}
        </ul>
      </nav>
    </header>
  )
}

/** Image de l'en-tête affichée dans l'écran du Mac pendant l'intro ; le vrai prend le relais à l'arrivée. */
export function HeaderPreview() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <span className="flex min-h-11 items-center text-lg font-semibold text-foreground">Louis de Caumont</span>
        <span className="hidden gap-6 text-muted-foreground lg:flex">
          {navLinks.map(({ href, label }) => (
            <span key={href} className="flex min-h-11 items-center">{label}</span>
          ))}
        </span>
        <Menu size={24} className="text-foreground lg:hidden" />
      </div>
    </div>
  )
}
