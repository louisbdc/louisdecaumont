"use client"

import { useState } from "react"
import { buttonClass } from "@/components/button-class"
import type { Ui } from "@/i18n/ui"
import { briefToRtf, briefToText, type BriefSection } from "@/lib/brief"

const inputClass =
  "neu-inset w-full rounded-xl px-4 py-3 text-base text-foreground placeholder:text-muted-foreground"
const choiceClass =
  "flex min-h-12 cursor-pointer items-center rounded-lg bg-card px-5 text-lg has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"

interface FieldProps {
  readonly id: string
  readonly label: string
  readonly placeholder: string
  readonly value: string
  readonly onChange: (value: string) => void
}

function Field({ id, label, placeholder, value, onChange }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-lg font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={2}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} field-sizing-content min-h-20`}
      />
    </div>
  )
}

/** Remplit un cahier des charges dans le navigateur : rien n'est envoyé ni gardé. */
export function BriefBuilder({ text }: { readonly text: Ui["brief"] }) {
  const [kind, setKind] = useState(0)
  const [answers, setAnswers] = useState<Readonly<Record<string, string>>>({})
  const [features, setFeatures] = useState<readonly string[]>([])
  const [message, setMessage] = useState("")

  const answer = (key: string, value: string) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setMessage("")
  }
  const { label: kindLabel, question, placeholder } = text.kinds[kind]
  const valueOf = (key: string) => answers[key]?.trim() || text.missing
  const sections: readonly BriefSection[] = [
    { title: text.kindLegend, body: kindLabel },
    ...text.fields.map(({ label }, index) => ({ title: label, body: valueOf(`field-${index}`) })),
    { title: question, body: valueOf(`kind-${kind}`) },
    {
      title: text.featuresLegend,
      body: text.features.filter((feature) => features.includes(feature)).map((feature) => `- ${feature}`).join("\n") || text.missing,
    },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(briefToText(text.title, sections))
      setMessage(text.copied)
    } catch (error) {
      console.error("Copie impossible", error)
      setMessage(text.copyFailed)
    }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([briefToRtf(text.title, sections)], { type: "application/rtf" }))
    Object.assign(document.createElement("a"), { href: url, download: `${text.fileName}.rtf` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(text.downloaded)
  }

  return (
    <div className="grid items-start gap-x-14 gap-y-14 lg:grid-cols-2">
      <form onSubmit={(event) => event.preventDefault()} className="space-y-8">
        <fieldset>
          <legend className="mb-3 text-lg font-medium">{text.kindLegend}</legend>
          <div className="flex flex-wrap gap-3">
            {text.kinds.map(({ label }, index) => (
              <label key={label} className={choiceClass}>
                <input type="radio" name="kind" checked={index === kind} onChange={() => setKind(index)} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {text.fields.map((field, index) => (
          <Field
            key={field.label}
            id={`field-${index}`}
            label={field.label}
            placeholder={field.placeholder}
            value={answers[`field-${index}`] ?? ""}
            onChange={(value) => answer(`field-${index}`, value)}
          />
        ))}
        <Field
          key={question}
          id={`kind-${kind}`}
          label={question}
          placeholder={placeholder}
          value={answers[`kind-${kind}`] ?? ""}
          onChange={(value) => answer(`kind-${kind}`, value)}
        />
        <fieldset>
          <legend className="mb-3 text-lg font-medium">{text.featuresLegend}</legend>
          <div className="flex flex-wrap gap-3">
            {text.features.map((feature) => (
              <label key={feature} className={choiceClass}>
                <input
                  type="checkbox"
                  checked={features.includes(feature)}
                  onChange={({ target }) =>
                    setFeatures((current) => (target.checked ? [...current, feature] : current.filter((item) => item !== feature)))
                  }
                  className="sr-only"
                />
                {feature}
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <section aria-label={text.preview} className="rounded-2xl bg-card p-6 sm:p-8 lg:sticky lg:top-24">
        <div tabIndex={0} role="group" aria-label={text.preview} className="space-y-4 overflow-y-auto lg:max-h-[55vh]">
          <p className="text-2xl font-semibold tracking-tight">{text.title}</p>
          <dl className="space-y-4">
            {sections.map(({ title, body }, index) => (
              <div key={title}>
                <dt className="font-semibold">{`${index + 1}. ${title}`}</dt>
                <dd className={`mt-1 break-words whitespace-pre-wrap ${body === text.missing ? "text-muted-foreground" : "text-foreground/90"}`}>
                  {body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={download} className={buttonClass}>
            {text.download}
          </button>
          <button type="button" onClick={copy} className="min-h-11 cursor-pointer text-lg font-medium underline underline-offset-4">
            {text.copy}
          </button>
        </div>
        <p role="status" className="mt-4 min-h-6 text-muted-foreground">
          {message || text.privacy}
        </p>
      </section>
    </div>
  )
}
