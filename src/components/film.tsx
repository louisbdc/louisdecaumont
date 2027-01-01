import { JsonLd } from "@/components/json-ld"
import { SITE_URL, type Locale } from "@/i18n/config"

interface FilmProps {
  readonly name: string
  readonly description: string
  readonly src: string
  readonly poster: string
  /** Durée au format ISO 8601, par exemple PT19S. */
  readonly duration: string
  readonly date: string
  readonly locale: Locale
}

/** Une vidéo muette, chargée seulement quand on la lance, et décrite aux moteurs de recherche. */
export function Film({ name, description, src, poster, duration, date, locale }: FilmProps) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name,
          description,
          inLanguage: locale,
          thumbnailUrl: `${SITE_URL}${poster}`,
          contentUrl: `${SITE_URL}${src}`,
          uploadDate: date,
          duration,
          creator: { "@id": `${SITE_URL}/#louis` },
        }}
      />
      <video
        src={src}
        poster={poster}
        controls
        muted
        loop
        playsInline
        preload="none"
        width={1600}
        height={900}
        aria-label={description}
        className="aspect-video w-full rounded-xl bg-card"
      />
    </>
  )
}
