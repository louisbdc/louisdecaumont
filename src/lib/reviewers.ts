/** Les trois relecteurs, dans l'ordre des objectifs de la scène 3D et de la page Méthode. */
export const reviewers = [
  {
    title: "Le critique",
    text: "Il lit sans rien modifier. Pour chaque défaut, il doit donner un scénario concret où ça casse.",
  },
  {
    title: "Le casseur",
    text: "Il écrit des tests hostiles et joue l'utilisateur pressé, maladroit ou malveillant.",
  },
  {
    title: "Le testeur",
    text: "Il ouvre l'application, suit le parcours, contrôle la base de données et rapporte ce qu'il a vu.",
  },
] as const
