// Renders figures/*.svg to high-resolution PNG (≈ 300 dpi at print size) using Microsoft Edge.
// Usage (from docs/paper):  node render_figures.mjs <path-to-playwright-core>
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] ?? "playwright-core")
const dir = path.resolve("figures")
const browser = await chromium.launch({ channel: "msedge", headless: true })
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
  const svg = fs.readFileSync(path.join(dir, f), "utf8")
  const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/)
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 4 })
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`)
  await page.locator("svg").screenshot({ path: path.join(dir, f.replace(".svg", ".png")) })
  await page.close()
  console.log("rendered", f)
}
await browser.close()
