export interface BriefSection {
  readonly title: string
  readonly body: string
}

export function briefToText(title: string, sections: readonly BriefSection[]) {
  return [title, ...sections.map(({ title: heading, body }, index) => `${index + 1}. ${heading}\n${body}`)].join("\n\n")
}

/** En RTF, tout caractère hors ASCII s'écrit avec son code, sur 16 bits signés. */
function escapeRtf(text: string) {
  return text
    .replace(/[\\{}]/g, "\\$&")
    .replace(/[^\x00-\x7f]/g, (character) => `\\u${(character.charCodeAt(0) << 16) >> 16}?`)
    .replace(/\r?\n/g, "\\par\n")
}

/** Format lu par Word, Pages, LibreOffice et Google Docs, sans bibliothèque. */
export function briefToRtf(title: string, sections: readonly BriefSection[]) {
  const body = sections.map(
    ({ title: heading, body }, index) =>
      `{\\b\\fs28 ${index + 1}. ${escapeRtf(heading)}\\par}\n{\\fs22 ${escapeRtf(body)}\\par}\\par`,
  )
  return `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\n{\\b\\fs40 ${escapeRtf(title)}\\par}\\par\n${body.join("\n")}\n}`
}
