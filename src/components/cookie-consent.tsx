"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import type { Ui } from "@/i18n/ui"
import { startPostHog, stopPostHog } from "@/lib/posthog"

const STORAGE_KEY = "cookie-consent"
// L'ancienne valeur « granted » ne couvrait que Google Analytics : ces visiteurs sont interrogés à nouveau.
const GRANTED = "granted-posthog"
const DENIED = "denied"

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
  }
}

function updateConsent(granted: boolean) {
  window.gtag?.("consent", "update", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: granted ? "granted" : "denied",
  })
  if (granted) void startPostHog()
  else stopPostHog()
}

export function CookieConsent({ text, privacyHref }: { readonly text: Ui["cookies"]; readonly privacyHref: string }) {
  const [visible, setVisible] = useState(false)

  const handleChoice = useCallback((granted: boolean) => {
    localStorage.setItem(STORAGE_KEY, granted ? GRANTED : DENIED)
    updateConsent(granted)
    setVisible(false)
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored === GRANTED) {
      updateConsent(true)
    } else if (stored !== DENIED) {
      setVisible(true)
    }

    function onOpenSettings() {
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
