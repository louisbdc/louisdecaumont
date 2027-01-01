import type { PostHog } from "posthog-js"
import { storage } from "@/lib/storage"

/** Chemin du site qui relaie vers PostHog (voir next.config.ts) : les bloqueurs coupent son domaine. */
const RELAY_PATH = "/relais"
const REFUSED_KEY = "posthog-refuse"

let client: Promise<PostHog> | undefined

async function load(token: string, host: string) {
  const { default: posthog } = await import("posthog-js")
  posthog.init(token, {
    api_host: RELAY_PATH,
    ui_host: host.replace(".i.", "."),
    defaults: "2026-08-30",
    // La page de confidentialité promet de ne pas filmer les visites.
    disable_session_recording: true,
    disable_surveys: true,
    opt_out_persistence_by_default: true,
  })
  return posthog
}

export const isPostHogRefused = () => storage.get(REFUSED_KEY) !== null

/** Charge PostHog dès l'arrivée, sauf si le visiteur l'a coupé. */
export async function startPostHog() {
  if (isPostHogRefused()) return
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST
  if (!token || !host) {
    console.warn("PostHog n'est pas configuré : les visites ne sont pas mesurées.")
    return
  }
  try {
    client ??= load(token, host)
    const posthog = await client
    if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing()
  } catch (error) {
    client = undefined
    console.warn("PostHog n'a pas pu être chargé", error)
  }
}

/** Coupe la mesure et efface ses cookies, ou la rétablit. */
export function setPostHogRefused(refused: boolean) {
  if (refused) {
    storage.set(REFUSED_KEY, "1")
    client?.then((posthog) => posthog.opt_out_capturing()).catch(() => undefined)
    return
  }
  storage.set(REFUSED_KEY, null)
  void startPostHog()
}

/** Envoie un évènement, sauf si le visiteur a coupé la mesure. Jamais de donnée personnelle ici. */
export function track(event: string) {
  client?.then((posthog) => posthog.capture(event)).catch(() => undefined)
}
