const MAX_LENGTH = 62 // au-delà, Google coupe le titre

/** Ajoute le nom en fin de titre, sauf si Google devait couper. */
export function metaTitle(title: string) {
  const full = `${title} | Louis de Caumont`
  return full.length <= MAX_LENGTH ? full : title
}
