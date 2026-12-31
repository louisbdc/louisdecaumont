"use client"

export function CookieSettingsButton({ label }: { readonly label: string }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}
      className="min-h-11 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
    >
      {label}
    </button>
  )
}
