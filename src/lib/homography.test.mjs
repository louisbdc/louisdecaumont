// node --test src/lib/homography.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { quadToMatrix3d } from "./homography.ts"

const apply = (m, x, y) => {
  const w = m[3] * x + m[7] * y + m[15]
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w]
}

test("chaque coin du rectangle arrive sur le coin visé", () => {
  const quad = [[120, 80], [900, 140], [860, 610], [90, 700]]
  const m = quadToMatrix3d(1440, 900, quad)
  const corners = [[0, 0], [1440, 0], [1440, 900], [0, 900]]
  corners.forEach(([x, y], i) => apply(m, x, y).forEach((v, k) => assert.ok(Math.abs(v - quad[i][k]) < 1e-6)))
})

test("plein cadre donne l'identité", () => {
  const m = quadToMatrix3d(1440, 900, [[0, 0], [1440, 0], [1440, 900], [0, 900]])
  assert.deepEqual(m.map((v) => Math.round(v * 1e9) / 1e9 + 0), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
})
