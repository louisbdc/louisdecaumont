/** localStorage sans plantage : certains navigateurs l'interdisent et lèvent une erreur au moindre accès. */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  /** Une valeur null efface la clé. */
  set(key: string, value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    } catch {
      // Stockage interdit : le choix vaut pour cette visite, et sera redemandé à la prochaine.
    }
  },
}
