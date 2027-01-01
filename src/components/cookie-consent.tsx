"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import type { Ui } from "@/i18n/ui"
import { isPostHogRefused, setPostHogRefused, startPostHog } from "@/lib/posthog"
import { storage } from "@/lib/storage"

const STORAGE_KEY = "cookie-consent"
const GRANTED = "granted"
const DENIED = "denied-google"
// Valeurs du 1er janvier 2027 au plus tard, quand le choix couvrait toute la mesure d'audience.
const OLD_GRANTED = "granted-posthog"
const OLD_DENIED = "denied"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

function updateConsent(granted: boolean) {
  window.gtag?.("consent", "update", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: granted ? "granted" : "denied",
  })
}

export function CookieConsent({ text, privacyHref }: { readonly text: Ui["cookies"]; readonly privacyHref: string }) {
  const [visible, setVisible] = useState(false)
  // Le réglage de PostHog n'apparaît que lorsque la personne rouvre le choix.
  const [settings, setSettings] = useState<{ readonly refused: boolean } | null>(null)

  const handleChoice = useCallback((granted: boolean) => {
    storage.set(STORAGE_KEY, granted ? GRANTED : DENIED)
    updateConsent(granted)
    setVisible(false)
    setSettings(null)
  }, [])

  useEffect(() => {
    const stored = storage.get(STORAGE_KEY)

    if (stored === OLD_DENIED) {
      // Cette personne a refusé toute mesure : son refus vaut aussi pour PostHog.
      setPostHogRefused(true)
      storage.set(STORAGE_KEY, DENIED)
    } else {
      void startPostHog()
    }

    if (stored === GRANTED || stored === OLD_GRANTED) {
      updateConsent(true)
    } else if (!stored) {
      setVisible(true)
    }

    function onOpenSettings() {
      setSettings({ refused: isPostHogRefused() })
      setVisible(true)
    }

    window.addEventListener("open-cookie-settings", onOpenSettings)
    return () =>
      window.removeEventListener("open-cookie-settings", onOpenSettings)
  }, [])

  if (!visible) return null
  return (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 px-6 py-4 backdrop-blur-sm transition-[translate,opacity] duration-300 starting:translate-y-full starting:opacity-0 motion-reduce:transition-none"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {text.text}{" "}
              <Link
                href={privacyHref}
                className="underline transition-colors hover:text-foreground"
              >
                {text.more}
              </Link>
              {settings && (
                <button
                  onClick={() => {
                    setPostHogRefused(!settings.refused)
                    setSettings({ refused: !settings.refused })
                  }}
                  className="block min-h-11 underline transition-colors hover:text-foreground"
                >
                  {settings.refused ? text.resume : text.stop}
                </button>
              )}
            </p>
            <div className="flex shrink-0 gap-3">
              <button
                onClick={() => handleChoice(false)}
                className="rounded-md border border-border min-h-11 px-5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {text.refuse}
              </button>
              <button
                onClick={() => handleChoice(true)}
                className="rounded-md bg-foreground min-h-11 px-5 text-sm text-background transition-colors hover:bg-foreground/90"
              >
                {text.accept}
              </button>
            </div>
          </div>
        </div>
  )
}
