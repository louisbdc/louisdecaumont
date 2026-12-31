import fs from "fs"
import path from "path"
import matter from "gray-matter"
import type { Locale } from "@/i18n/config"
import { pathFor } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

const PROJECTS_DIR = path.join(process.cwd(), "src/content/projets")
const REQUIRED_FIELDS = ["title", "start", "period", "kind", "reason", "description", "stack", "image"] as const

const TRANSLATED_FIELDS = ["period", "kind", "reason", "description"] as const

/** Diskovery a sa propre page dans src/app/projets/diskovery. */
const STANDALONE_SLUGS: readonly string[] = ["diskovery"]

export interface Project {
  /** Nom du fichier français, commun à toutes les langues. */
  readonly slug: string
  /** Adresse complète, langue comprise. */
  readonly path: string
  readonly title: string
  /** Mois de début, au format AAAA-MM : sert au tri et au classement par année. */
  readonly start: string
  readonly period: string
  readonly kind: string
  /** Pourquoi le projet existe, en une phrase. */
  readonly reason: string
  readonly description: string
  readonly stack: readonly string[]
  readonly url?: string
  readonly urlLabel?: string
  readonly image: string
  /** Légende, quand l'image montre des données d'exemple. */
  readonly imageNote?: string
  readonly imageBefore?: string
  /** Rang sur la page d'accueil ; absent si le projet n'y figure pas. */
  readonly homeOrder?: number
  readonly content: string
}

export interface ProjectYear {
  readonly year: string
  readonly summary: string
  readonly projects: readonly Project[]
}

function readProject(file: string): Project {
  const { data, content } = matter(fs.readFileSync(path.join(PROJECTS_DIR, file), "utf-8"))

  const missing = REQUIRED_FIELDS.filter((field) => !data[field])
  if (missing.length > 0) {
    throw new Error(`Projet ${file} : champs manquants (${missing.join(", ")})`)
  }
  if (!/^\d{4}-\d{2}$/.test(data.start)) {
    throw new Error(`Projet ${file} : « start » doit être au format AAAA-MM`)
  }

  const slug = file.replace(".mdx", "")
  return { ...(data as Omit<Project, "slug" | "path" | "content">), slug, path: `/projets/${slug}`, content }
}

/** Textes traduits posés sur le projet d'origine : dates, images et techniques restent communes. */
function translate(project: Project, locale: Locale): Project | null {
  if (locale === "fr") return project
  const file = path.join(process.cwd(), "src/content/i18n", locale, "projets", `${project.slug}.mdx`)
  if (!fs.existsSync(file)) return null

  const { data, content } = matter(fs.readFileSync(file, "utf-8"))
  const missing = TRANSLATED_FIELDS.filter((field) => !data[field] || (project.imageNote && !data.imageNote))
  if (missing.length > 0) throw new Error(`Projet ${locale}/${project.slug} : champs manquants (${missing.join(", ")})`)
  const { title, period, kind, reason, description, imageNote, urlLabel } = data
  return {
    ...project,
    title: title ?? project.title,
    period,
    kind,
    reason,
    description,
    imageNote,
    urlLabel,
    content,
    path: pathFor(locale, `projets/${project.slug}`) ?? "",
  }
}

export function getAllProjects(locale: Locale = "fr"): readonly Project[] {
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => translate(readProject(file), locale))
    .filter((project) => project !== null)
    .sort((a, b) => b.start.localeCompare(a.start) || a.title.localeCompare(b.title))
}

/** Projets dont l'article est rendu par la route /projets/[slug]. */
export function getArticleProjects(locale: Locale = "fr"): readonly Project[] {
  return getAllProjects(locale).filter((project) => !STANDALONE_SLUGS.includes(project.slug))
}

export function getHomeProjects(locale: Locale = "fr"): readonly Project[] {
  return getAllProjects(locale)
    .filter((project) => project.homeOrder !== undefined)
    .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0))
}

export function getProjectYears(locale: Locale = "fr"): readonly ProjectYear[] {
  const projects = getAllProjects(locale)
  const summaries: Readonly<Record<string, string>> = getUi(locale).years
  const years = [...new Set(projects.map((project) => project.start.slice(0, 4)))]

  return years.map((year) => ({
    year,
    summary: summaries[year] ?? "",
    projects: projects.filter((project) => project.start.startsWith(year)),
  }))
}
