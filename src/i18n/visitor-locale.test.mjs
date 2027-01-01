// node --experimental-strip-types --test src/i18n/visitor-locale.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { arrivalLocale, preferredLocale } from "./visitor-locale.ts"

test("suit l'ordre du navigateur, et garde le français dès qu'il est cité", () => {
  const cases = [
    ["de-DE,de;q=0.9,en;q=0.8", "de"],
    ["en;q=0.5, nl;q=0.9", "nl"],
    ["pt-BR,pt;q=0.9,en;q=0.7", "en"],
    ["en-US,en;q=0.9,fr;q=0.8", "fr"],
    ["en,fr;q=0", "en"],
    ["ES-mx", "es"],
    ["pl", undefined],
    ["*", undefined],
    ["", undefined],
    [null, undefined],
    ["de;q=abc,,;;", undefined],
  ]
  for (const [header, expected] of cases) assert.equal(preferredLocale(header), expected, String(header))
})

const visit = { "sec-fetch-dest": "document", "sec-fetch-site": "cross-site", "accept-language": "de", "user-agent": "Mozilla/5.0" }
const arrive = (changes = {}, chosen) => arrivalLocale(new Headers({ ...visit, ...changes }), chosen)

test("envoie un visiteur vers sa langue", () => assert.equal(arrive(), "de"))
test("respecte le choix fait à la main", () => {
  assert.equal(arrive({}, "fr"), undefined)
  assert.equal(arrive({}, "it"), "it")
  assert.equal(arrive({}, "xx"), "de")
})
test("laisse les robots, les préchargements et les liens internes", () => {
  assert.equal(arrive({ "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" }), undefined)
  assert.equal(arrive({ "sec-fetch-dest": "empty" }), undefined)
  assert.equal(arrive({ "sec-fetch-site": "same-origin" }), undefined)
  assert.equal(arrivalLocale(new Headers({ "accept-language": "de" }), undefined), undefined)
})
