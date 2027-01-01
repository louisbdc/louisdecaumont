interface EmailRequest {
  readonly serviceId: string
  readonly templateId: string
  readonly publicKey: string
  readonly params: Readonly<Record<string, string>>
}

/** Envoie un e-mail par EmailJS. Leur bibliothèque plante quand le navigateur interdit le stockage. */
export async function sendEmail({ serviceId, templateId, publicKey, params }: EmailRequest) {
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: params,
    }),
  })
  if (!response.ok) throw new Error(`EmailJS a répondu ${response.status} : ${await response.text()}`)
}
