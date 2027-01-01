import fs from "fs"
import path from "path"
import matter from "gray-matter"
import readingTime from "reading-time"
import type { Locale } from "@/i18n/config"
import { pathFor } from "@/i18n/paths"
import { fill, getUi } from "@/i18n/ui"

const BLOG_DIR = path.join(process.cwd(), "src/content/blog")

export interface FAQ {
  question: string
  answer: string
}

export interface PhotoCredit {
  photographer: string
  photographerUrl: string
  photoUrl: string
  source: string
}

export interface BlogPost {
  slug: string
  /** Nom du fichier français, commun à toutes les langues. */
  key: string
  /** Adresse complète, langue comprise. */
  path: string
  title: string
  seoTitle?: string
  description: string
  date: string
  updated?: string
  keywords: string[]
  faq: FAQ[]
  readingTime: string
  content: string
  cover?: string
  coverAlt?: string
  coverCredit?: PhotoCredit
  /** Clés des articles proposés en fin de lecture. */
  related: string[]
}

export interface BlogPostMeta {
  slug: string
  key: string
  path: string
  title: string
  seoTitle?: string
  description: string
  date: string
  updated?: string
  keywords: string[]
  readingTime: string
  cover?: string
  coverAlt?: string
}

/** Un article traduit garde la clé, la date et la photo de l'original ; ses textes viennent du fichier de sa langue. */
function readPost(key: string, locale: Locale): BlogPost | null {
  const folder = locale === "fr" ? BLOG_DIR : path.join(process.cwd(), "src/content/i18n", locale, "blog")
  const filePath = path.join(folder, `${key}.mdx`)
  if (!fs.existsSync(filePath)) return null

  const { data: own, content } = matter(fs.readFileSync(filePath, "utf-8"))
  const originalPath = path.join(BLOG_DIR, `${key}.mdx`)
  const original = locale !== "fr" && fs.existsSync(originalPath) ? matter(fs.readFileSync(originalPath, "utf-8")).data : {}
  const data = { ...original, ...own }

  return {
    slug: own.slug ?? key,
    path: pathFor(locale, `blog/${key}`) ?? "",
    // Espace insécable : « ? » et « : » ne passent jamais seuls à la ligne.
    title: (own.title ?? "").replace(/ ([?!:;])/g, "\u00a0$1"),
    seoTitle: own.seoTitle,
    description: own.description ?? "",
    date: data.date ?? "",
    updated: data.updated,
    keywords: own.keywords ?? [],
    faq: own.faq ?? [],
    readingTime: fill(getUi(locale).post.minutes, { n: Math.ceil(readingTime(content).minutes) }),
    content,
    cover: data.cover,
    coverAlt: own.coverAlt,
    coverCredit: data.coverCredit,
    related: data.related ?? [],
    key,
  }
}

function getKeys(locale: Locale): readonly string[] {
  const folder = locale === "fr" ? BLOG_DIR : path.join(process.cwd(), "src/content/i18n", locale, "blog")
  if (!fs.existsSync(folder)) return []
  return fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(".mdx", ""))
}

export function getPostBySlug(slug: string, locale: Locale = "fr"): BlogPost | null {
  if (locale === "fr") return readPost(slug, locale)
  return getPosts(locale).find((post) => post.slug === slug) ?? null
}

export const getPostByKey = readPost

function getPosts(locale: Locale): readonly BlogPost[] {
  return getKeys(locale)
    .map((key) => readPost(key, locale))
    .filter((post) => post !== null)
}

export function getAllPosts(locale: Locale = "fr"): readonly BlogPostMeta[] {
  return [...getPosts(locale)].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getAllSlugs(locale: Locale = "fr"): string[] {
  return getPosts(locale).map((post) => post.slug)
}
