"use client"

import { useEffect, useRef } from "react"
import { hasFastGraphics } from "@/lib/fast-graphics"

const ANIMATED_SHARE = 0.94 // le reste du défilement laisse le hero posé
const FOLLOW_SPEED = 9 // rattrapage du défilement, par seconde
const AUTOPLAY_MS = { mac: 5200, phone: 3200 }

type Phase = "dark" | "enter" | "in" | "off"

const LOAD_LIMIT_MS = 8000 // au-delà, le hero s'affiche sans 3D (même délai dans globals.css)

// Mêmes conditions que dans globals.css, sans quoi le hero serait masqué sans intro pour le révéler.
const INTRO_QUERY = "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 560px)"
const PHONE_QUERY = "(max-width: 767px)"

/** Hauteur de la scène, pas de la fenêtre : sur iOS, la barre d'outils les rend différentes. */
function trackEnd(track: HTMLElement, stage: HTMLElement) {
  return track.offsetTop + track.offsetHeight - stage.offsetHeight
}

/** Fait défiler jusqu'au hero ; le moindre geste de la personne reprend la main. */
function playThrough(track: HTMLElement, stage: HTMLElement) {
  const from = window.scrollY
  const to = trackEnd(track, stage)
  const duration = window.matchMedia(PHONE_QUERY).matches ? AUTOPLAY_MS.phone : AUTOPLAY_MS.mac
  const startedAt = performance.now()
  const stop = new AbortController()
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(type, () => stop.abort(), { signal: stop.signal, passive: true })
  }
  const step = (now: number) => {
    if (stop.signal.aborted) return
    if (!track.isConnected) return stop.abort()
    const t = Math.min(1, (now - startedAt) / duration)
    const eased = t * t * (3 - 2 * t)
    window.scrollTo({ top: from + (to - from) * eased, behavior: "instant" })
    if (t < 1) requestAnimationFrame(step)
    else stop.abort()
  }
  requestAnimationFrame(step)
}

interface IntroText {
  readonly introLabel: string
  readonly enter: string
  readonly orScroll: string
}

export function DeviceIntro({ text, children }: Readonly<{ text: IntroText; children: React.ReactNode }>) {
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const screen = screenRef.current
    if (!track || !stage || !canvas || !screen) return

    const setPhase = (phase: Phase) => {
      if (track.dataset.phase !== phase) track.dataset.phase = phase
    }
    const intro = window.matchMedia(INTRO_QUERY)
    const phone = window.matchMedia(PHONE_QUERY)

    // Texte agrandi ou petit téléphone : le hero ne tiendrait pas dans l'écran.
    const content = screen.querySelector("section")
    const fits = () => !content || content.scrollHeight <= window.innerHeight

    let stop = () => {}
    const showPlainHero = () => {
      stop()
      stop = () => {}
      setPhase("off")
    }

    const play = () => {
      let cancelled = false
      let frame = 0
      let release = () => {}
      const limit = window.setTimeout(showPlainHero, LOAD_LIMIT_MS)

      const start = async () => {
        const { createDeviceScene } = await import("@/lib/device-scene")
        if (cancelled) return
        const device = await createDeviceScene(canvas, phone.matches ? "phone" : "mac")
        if (cancelled) return device.dispose()

        const readScroll = () => {
          const range = track.offsetHeight - stage.offsetHeight
          return Math.min(1, Math.max(0, (window.scrollY - track.offsetTop) / (range * ANIMATED_SHARE)))
        }
        const resize = () => {
          if (!fits()) return showPlainHero()
          device.resize(stage.clientWidth, stage.clientHeight)
        }
        const observer = new ResizeObserver(resize)
        device.resize(stage.clientWidth, stage.clientHeight)
        observer.observe(stage)
        window.clearTimeout(limit)
        release = () => {
          observer.disconnect()
          device.dispose()
        }

        let progress = readScroll()
        const startedAt = performance.now()
        let last = startedAt
        const tick = (now: number) => {
          frame = requestAnimationFrame(tick)
          const goal = readScroll()
          const delta = Math.min(0.1, (now - last) / 1000)
          last = now
          const passed = window.scrollY >= trackEnd(track, stage)
          const next = progress + (goal - progress) * (1 - Math.exp(-FOLLOW_SPEED * delta))
          progress = passed || Math.abs(goal - next) < 0.0004 ? goal : next

          if (progress === 1) {
            if (track.dataset.phase === "in") return
            screen.removeAttribute("style")
            setPhase("in")
            return
          }
          const { transform, opacity, radius } = device.render(progress, Math.max(0, now - startedAt) / 1000)
          screen.style.transform = transform ?? "none"
          screen.style.opacity = String(opacity)
          screen.style.borderRadius = `${radius}px`
          canvas.dataset.ready = "true"
          setPhase(opacity === 0 ? "dark" : "enter")
        }
        frame = requestAnimationFrame(tick)
      }

      start().catch((error: unknown) => {
        console.error("Intro 3D indisponible, hero affiché normalement", error)
        if (!cancelled) showPlainHero()
      })
      return () => {
        cancelled = true
        window.clearTimeout(limit)
        cancelAnimationFrame(frame)
        release()
        screen.removeAttribute("style")
      }
    }

    // iOS peut reprendre le contexte en arrière-plan : plutôt le hero simple qu'un appareil sans reflets.
    const onContextLost = () => {
      if (canvas.dataset.ready) showPlainHero()
    }
    // Relancé si la fenêtre change de format ou si la préférence de mouvement change.
    const restart = () => {
      stop()
      stop = () => {}
      setPhase("dark")
      if (!intro.matches) return
      if (!fits() || !hasFastGraphics()) return setPhase("off")
      stop = play()
    }
    restart()
    track.dataset.started = "true"
    canvas.addEventListener("webglcontextlost", onContextLost)
    intro.addEventListener("change", restart)
    phone.addEventListener("change", restart)

    // Au clavier seulement : à la souris, la page bougerait sous le clic, qui serait perdu.
    const reveal = ({ target }: FocusEvent) => {
      if (!(target as Element).matches(":focus-visible")) return
      if (!intro.matches || track.dataset.phase === "in" || track.dataset.phase === "off") return
      window.scrollTo({ top: trackEnd(track, stage), behavior: "instant" })
    }
    screen.addEventListener("focusin", reveal)

    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost)
      stop()
      intro.removeEventListener("change", restart)
      phone.removeEventListener("change", restart)
      screen.removeEventListener("focusin", reveal)
    }
  }, [])

  return (
    <section ref={trackRef} data-phase="dark" suppressHydrationWarning aria-label={text.introLabel} className="mac-intro">
      <div ref={stageRef} className="mac-stage">
        <canvas ref={canvasRef} aria-hidden="true" className="mac-canvas" />
        <div className="mac-open absolute inset-x-0 z-10 flex-col items-center gap-2 text-[#c4c4c6]">
          <button
            type="button"
            onClick={() => trackRef.current && stageRef.current && playThrough(trackRef.current, stageRef.current)}
            className="min-h-12 cursor-pointer rounded-lg bg-[#f2f2f0] px-6 text-lg font-medium text-[#0b0b0c] hover:bg-white"
          >
            {text.enter}
          </button>
          <p>{text.orScroll}</p>
        </div>
        <div ref={screenRef} className="mac-screen clair bg-background">
          {children}
        </div>
      </div>
    </section>
  )
}
