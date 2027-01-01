import { isForeignLocale, type Locale } from "./config.ts"

/** Choix fait à la main dans le pied de page. */
export const LOCALE_COOKIE = "langue"

const ROBOTS = /bot|crawl|spider|slurp|inspectiontool|lighthouse|preview/i

/**
 * Langue préférée parmi celles du site, d'après Accept-Language ; rien si aucune ne convient.
 * Le français l'emporte dès qu'il est cité : beaucoup de Français ont un ordinateur réglé en anglais.
 */
export function preferredLocale(acceptLanguage: string | null): Locale | undefined {
  const codes = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().toLowerCase().split(";")
      const quality = params.map((param) => param.trim()).find((param) => param.startsWith("q="))
      return { code: tag.split("-")[0], quality: quality ? Number(quality.slice(2)) : 1 }
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality)
    .map(({ code }) => code)
  return codes.includes("fr") ? "fr" : codes.find(isForeignLocale)
}

/**
 * Langue vers laquelle envoyer la personne qui arrive sur une page française, ou rien s'il faut l'y laisser.
 * Les robots lisent toujours la page demandée, et un lien suivi à l'intérieur du site est respecté.
 */
export function arrivalLocale(headers: Headers, chosen: string | undefined): Locale | undefined {
  // Seul un navigateur qui ouvre une page envoie « document » : ni les robots, ni les préchargements de Next.
  if (headers.get("sec-fetch-dest") !== "document") return undefined
  if (headers.get("sec-fetch-site") === "same-origin") return undefined
  if (ROBOTS.test(headers.get("user-agent") ?? "")) return undefined
  if (chosen === "fr") return undefined
  const locale = chosen && isForeignLocale(chosen) ? chosen : preferredLocale(headers.get("accept-language"))
  return locale === "fr" ? undefined : locale
}
