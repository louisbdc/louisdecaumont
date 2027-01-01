"use client"

import { useState, useRef, type ComponentType, type SVGProps, type FormEvent, type ReactNode } from "react"
import { buttonClass } from "@/components/button-class"
import type { Ui } from "@/i18n/ui"
import { track } from "@/lib/posthog"
import { sendEmail } from "@/lib/send-email"
import { Mail, Phone, ArrowUpRight, MapPin, Clock, Loader2, CheckCircle, AlertCircle } from "lucide-react"

function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

interface ContactLink {
  readonly icon:
    | ComponentType<{ size?: number; className?: string }>
    | ComponentType<SVGProps<SVGSVGElement>>
  readonly label: string
  readonly value: string
  readonly href: string
}

type FormStatus = "idle" | "loading" | "success" | "error"

export function ContactPage({ text, hero }: { readonly text: Ui["contactPage"]; readonly hero: ReactNode }) {
  const contactLinks: readonly ContactLink[] = [
    { icon: Phone, label: text.phone, value: "+33 7 69 83 67 82", href: "tel:+33769836782" },
    { icon: Mail, label: text.email, value: "l2caumont@gmail.com", href: "mailto:l2caumont@gmail.com" },
    { icon: GithubIcon, label: "GitHub", value: "github.com/louisbdc", href: "https://github.com/louisbdc" },
    {
      icon: LinkedinIcon,
      label: "LinkedIn",
      value: "linkedin.com/in/louis-de-caumont",
      href: "https://linkedin.com/in/louis-de-caumont",
    },
  ]
  const info = [
    { icon: MapPin, label: text.location, value: text.place },
    { icon: Clock, label: text.availability, value: text.delay },
  ]
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<FormStatus>("idle")
  const [errorMessage, setErrorMessage] = useState("")

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formRef.current) return

    setStatus("loading")
    setErrorMessage("")

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const adminTemplateId = process.env.NEXT_PUBLIC_EMAILJS_ADMIN_TEMPLATE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

    if (!serviceId || !adminTemplateId || !publicKey) {
      setStatus("error")
      setErrorMessage(text.unavailable)
      return
    }

    const formData = new FormData(formRef.current)
    const fromName = formData.get("name")
    const fromEmail = formData.get("email")
    const subject = formData.get("subject")
    const message = formData.get("message")

    if (!fromName || !fromEmail || !subject || !message) {
      setStatus("error")
      setErrorMessage(text.missing)
      return
    }

    const templateParams = {
      from_name: fromName as string,
      from_email: fromEmail as string,
      subject: subject as string,
      message: message as string,
      reply_to: fromEmail as string,
    }

    try {
      await sendEmail({ serviceId, templateId: adminTemplateId, publicKey, params: templateParams })

      setStatus("success")
      track("contact_form_sent")
      window.gtag?.("event", "generate_lead")
      formRef.current.reset()
    } catch (err) {
      setStatus("error")
      console.error("Envoi du formulaire impossible", err)
      setErrorMessage(text.failure)
    }
  }

  return (
    <>
      {hero}
      <div className="pt-6 pb-20 sm:pt-10 sm:pb-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Contact form */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="glass flex flex-col gap-5 rounded-2xl p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {text.name}
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder={text.namePlaceholder}
                  className="neu-inset w-full rounded-xl px-4 py-3 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  {text.email}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder={text.emailPlaceholder}
                  className="neu-inset w-full rounded-xl px-4 py-3 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                {text.subject}
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                required
                placeholder={text.subjectPlaceholder}
                className="neu-inset w-full rounded-xl px-4 py-3 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                {text.message}
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                placeholder={text.messagePlaceholder}
                className="neu-inset w-full resize-none rounded-xl px-4 py-3 text-base text-foreground transition-colors duration-200 placeholder:text-muted-foreground"
              />
            </div>

            <button
              type="submit"
              disabled={status === "loading"}
              className={`mt-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${buttonClass}`}
            >
              {status === "loading" ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  {text.sending}
                </span>
              ) : (
                text.send
              )}
            </button>

            {status === "success" && (
              <div
                className="flex items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-base text-foreground"
              >
                <CheckCircle size={16} />
                {text.success}
              </div>
            )}

            {status === "error" && (
              <div
                className="flex items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-base text-destructive"
              >
                <AlertCircle size={16} />
                {errorMessage}
              </div>
            )}
          </form>

          {/* Sidebar */}
          <div
            className="flex flex-col gap-6"
          >
            {/* Direct links */}
            {contactLinks.map((link) => {
              const Icon = link.icon
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={
                    link.href.startsWith("mailto") ? undefined : "_blank"
                  }
                  rel={
                    link.href.startsWith("mailto")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  className="glass group flex cursor-pointer items-center gap-4 rounded-2xl p-5 transition-all duration-300 hover:bg-secondary"
                >
                  <div className="shrink-0 rounded-lg bg-muted p-2.5">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {link.label}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {link.value}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  />
                </a>
              )
            })}

            {/* Info cards */}
            <div className="grid grid-cols-2 gap-4">
              {info.map((item) => (
                <div
                  key={item.label}
                  className="glass rounded-2xl p-5"
                >
                  <item.icon
                    size={20}
                    className="mb-3 text-muted-foreground"
                  />
                  <p className="text-sm font-medium text-foreground">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div
          className="mt-20"
        >
          <h2 className="titre-section mb-10">
            {text.faqTitle}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {text.faq.map((item) => (
              <div key={item.question} className="glass rounded-2xl p-6">
                <h3 className="mb-2 text-base font-semibold text-foreground">{item.question}</h3>
                <p className="text-base leading-relaxed text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </>
  )
}
