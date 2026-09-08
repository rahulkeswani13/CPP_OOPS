// Source-link integrity: every http(s) URL in lessons/*.md must resolve
// (HTTP 200 after redirects) and every #fragment must match an id="..."
// anchor in the fetched page. Run: npm run check:sources.
// Network-dependent by nature: this is an opt-in audit, NOT part of the
// default gates (npm test / validate / verify:raii must stay offline-safe).

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const LESSONS_DIR = join(process.cwd(), 'lessons')
const TIMEOUT_MS = 20_000

function lessonUrls(text: string): string[] {
  const found = new Set<string>()
  for (const match of text.matchAll(/https?:\/\/[^)\s"']+/g)) {
    found.add(match[0].replace(/[.,;]+$/, ''))
  }
  return [...found]
}

async function fetchHtml(url: string): Promise<{ status: number; html: string } | null> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (content-audit)' },
    })
    const html = await response.text()
    clearTimeout(timer)
    return { status: response.status, html }
  } catch {
    return null
  }
}

function anchorPresent(html: string, fragment: string): boolean {
  // Matches id="frag" and id='frag'; decodes the two encodings pages use.
  const candidates = [fragment, decodeURIComponent(fragment), encodeURIComponent(fragment)]
  return candidates.some(
    (c) => html.includes(`id="${c}"`) || html.includes(`id='${c}'`),
  )
}

const files = readdirSync(LESSONS_DIR).filter((f) => f.endsWith('.md')).sort()
const byPage = new Map<string, Set<string>>()
for (const file of files) {
  const text = readFileSync(join(LESSONS_DIR, file), 'utf8')
  for (const url of lessonUrls(text)) {
    const hash = url.indexOf('#')
    const page = hash === -1 ? url : url.slice(0, hash)
    const fragment = hash === -1 ? null : url.slice(hash + 1)
    if (!byPage.has(page)) byPage.set(page, new Set())
    if (fragment !== null && fragment !== '') byPage.get(page)?.add(fragment)
  }
}

let failures = 0
for (const [page, fragments] of byPage) {
  const result = await fetchHtml(page)
  if (result === null) {
    console.log(`FAIL ${page}: unreachable`)
    failures += 1
    continue
  }
  if (result.status !== 200) {
    console.log(`FAIL ${page}: HTTP ${result.status}`)
    failures += 1
    continue
  }
  let ok = true
  for (const fragment of fragments) {
    if (!anchorPresent(result.html, fragment)) {
      console.log(`FAIL ${page}#${fragment}: anchor not found in page`)
      failures += 1
      ok = false
    }
  }
  if (ok) console.log(`ok   ${page}${fragments.size > 0 ? ` (${fragments.size} anchors)` : ''}`)
}

if (failures > 0) {
  console.error(`check:sources: ${failures} failure(s)`)
  process.exit(1)
}
console.log('check:sources: every lesson link resolves with a live anchor')
