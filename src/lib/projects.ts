import fs from "fs"
import path from "path"
import matter from "gray-matter"

const PROJECTS_DIR = path.join(process.cwd(), "src/content/projets")
const REQUIRED_FIELDS = ["title", "start", "period", "kind", "reason", "description", "stack", "image"] as const

/** Diskovery a sa propre page dans src/app/projets/diskovery. */
const STANDALONE_SLUGS: readonly string[] = ["diskovery"]

export interface Project {
  readonly slug: string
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

const YEAR_SUMMARIES: Readonly<Record<string, string>> = {
  "2026":
    "Je lance davantage de choses par moi-même : des applications natives, des outils pour mon propre usage, des boutiques en ligne. Le Carnet en Ligne et les sites déjà livrés continuent en parallèle.",
  "2025":
    "Fin d'Epitech et premiers sites pour des clients. Je découvre que mettre un site en ligne ne suffit pas : il faut aussi qu'on le trouve. Le Carnet en Ligne devient mon projet principal.",
  "2024":
    "Encore étudiant, j'apprends Flutter sur une vraie application, avec de vrais utilisateurs.",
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

  return { ...(data as Omit<Project, "slug" | "content">), slug: file.replace(".mdx", ""), content }
}

export function getAllProjects(): readonly Project[] {
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map(readProject)
    .sort((a, b) => b.start.localeCompare(a.start) || a.title.localeCompare(b.title))
}

/** Projets dont l'article est rendu par la route /projets/[slug]. */
export function getArticleProjects(): readonly Project[] {
  return getAllProjects().filter((project) => !STANDALONE_SLUGS.includes(project.slug))
}

export function getHomeProjects(): readonly Project[] {
  return getAllProjects()
    .filter((project) => project.homeOrder !== undefined)
    .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0))
}

export function getProjectYears(): readonly ProjectYear[] {
  const projects = getAllProjects()
  const years = [...new Set(projects.map((project) => project.start.slice(0, 4)))]

  return years.map((year) => ({
    year,
    summary: YEAR_SUMMARIES[year] ?? "",
    projects: projects.filter((project) => project.start.startsWith(year)),
  }))
}
