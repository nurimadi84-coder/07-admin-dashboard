import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'delivery')
mkdirSync(outDir, { recursive: true })
const outPath = join(outDir, 'dashboard-kpi-chart-table.png')

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({
  viewport: { width: 1440, height: 1100 },
  deviceScaleFactor: 1,
})
await page.goto('http://localhost:3003/', { waitUntil: 'networkidle' })
await page.waitForSelector('.kpi-grid')
await page.waitForSelector('.recharts-wrapper')
await page.waitForSelector('.orders-table')
await page.waitForTimeout(800)
await page.screenshot({ path: outPath, fullPage: true })
await browser.close()
console.log(`Screenshot saved: ${outPath}`)
