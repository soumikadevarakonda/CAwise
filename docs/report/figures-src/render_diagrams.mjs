import { chromium } from "playwright-core"
import path from "node:path"
const out = process.argv[2]
const b = await chromium.launch({ channel: "msedge", headless: true })
const p = await b.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 2 })
await p.goto("file:///" + path.resolve("diagrams.html").replace(/\\/g, "/"))
for (const id of ["arch", "er", "docflow", "assist"]) {
  await p.locator("#" + id).screenshot({ path: `${out}/diag-${id}.png` })
}
await b.close()
console.log("ok")
