import { readFile } from 'node:fs/promises'
import config from './config.json' with { type: 'json' }

// A fixed, synthetic year keeps offline renders reproducible.
export const noise = i => Math.abs(Math.sin(i * 47.37 + 1) * 8371) % 1
function example() {
  const weeks = []
  let totalContributions = 0
  for (let i = 0; i < 365; i++) {
    const day = new Date(Date.UTC(2025, 0, i + 1))
    if (!i || !day.getUTCDay()) weeks.push({ contributionDays: [] })
    const n = noise(i) < .42 && !(i >= 160 && i < 186 || i >= 359) ? 0 : 1 + Math.floor(noise(i + 437) * 8)
    totalContributions += n
    weeks.at(-1).contributionDays.push({ date: day.toISOString().slice(0,10), contributionCount: n })
  }
  return { calendar: { weeks, totalContributions }, commits: 742, prs: 68, issues: 32, stars: 104, repos: 26,
    languages: { Python: 34, Java: 25, TypeScript: 18, JavaScript: 14, CSS: 6, HTML: 3 } }
}

let cache
try {
  cache = JSON.parse(await readFile(new URL('data/github.json', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
export const sample = cache?.username !== config.username
export const data = sample ? example() : cache

// Largest remainders ensure that the legend and all 100 squares agree.
export function shares(languages) {
  const rows = Object.entries(languages).filter(([,n]) => n > 0).sort((a,b) => b[1]-a[1])
  const sum = rows.reduce((s,[,n]) => s+n, 0)
  if (rows.length > 6) rows.push(['Other', rows.splice(5).reduce((s,[,n]) => s+n, 0)])
  const result = rows.map(([name,n]) => ({name, exact: n*100/sum, count: Math.floor(n*100/sum)}))
  const left = 100 - result.reduce((s,r) => s+r.count, 0)
  for (const r of [...result].sort((a,b) => (b.exact-b.count)-(a.exact-a.count)).slice(0,left)) r.count++
  return result
}

export function streaks(days) {
  let current = [], longest = []
  for (const day of days) {
    if (day.contributionCount) {
      current.push(day.date)
      if (current.length > longest.length) longest = current
    } else current = []
  }
  return { current, longest }
}
