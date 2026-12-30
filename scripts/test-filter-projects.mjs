import fs from 'node:fs'
import path from 'node:path'

const projectsDir = path.join(process.cwd(), 'content', 'projects')
const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.md')).sort()

if (files.length < 40) {
  throw new Error(`Expected >= 40 project markdown files, found ${files.length}`)
}

const projects = files.map((file) => {
  const raw = fs.readFileSync(path.join(projectsDir, file), 'utf8')
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/)
  if (!fmMatch) throw new Error(`Missing frontmatter in ${file}`)
  const fm = fmMatch[1]

  const getField = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))
    return m ? m[1].trim().replace(/^"|"$/g, '') : ''
  }

  const getArray = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\n((?:\\s+- .+\\n?)+)`, 'm'))
    if (!m) return []
    return m[1]
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2).replace(/^"|"$/g, ''))
  }

  return {
    slug: file.replace(/\.md$/, ''),
    title: getField('title'),
    date: getField('date'),
    year: Number(getField('year')),
    featured: getField('featured') === 'true',
    categories: getArray('categories'),
    techStack: getArray('techStack'),
    raw,
  }
})

// Negative rules
const forbidden = ['Midnight Overdrive', 'Water Bug', 'Life Socks', 'codingyourpain.itch.io']
for (const p of projects) {
  for (const term of forbidden) {
    if (p.raw.toLowerCase().includes(term.toLowerCase())) {
      throw new Error(`Forbidden term "${term}" found in ${p.slug}.md`)
    }
  }
}

// Chronological top 3 check
const sorted = [...projects].sort((a, b) => {
  const da = a.date.length === 7 ? `${a.date}-01` : a.date
  const db = b.date.length === 7 ? `${b.date}-01` : b.date
  return db.localeCompare(da)
})

const top3 = sorted.slice(0, 3).map((p) => p.title)
const expectedTop3 = ['Overdrive', 'Christmas Robbers', 'HEXHAVEN']
for (const expected of expectedTop3) {
  if (!top3.includes(expected)) {
    throw new Error(`Expected ${expected} in top 3 chronological projects, got: ${top3.join(', ')}`)
  }
}

// Multi-category & filter check
const rustMatches = projects.filter((p) =>
  [p.title, ...p.techStack].join(' ').toLowerCase().includes('rust'),
)
if (!rustMatches.some((p) => p.slug === 'talu-engine')) {
  throw new Error('Expected Talu Engine to match "rust" search')
}

const jamCount = projects.filter((p) => p.categories.includes('Game Jam & Hackathon')).length
const gameCount = projects.filter((p) => p.categories.includes('Games & Engine')).length
const featuredCount = projects.filter((p) => p.featured).length

console.log(`PASS: ${projects.length} projects validated`)
console.log(`Top 3 chronological: ${top3.join(' -> ')}`)
console.log(`Counts -> Games & Engine: ${gameCount}, Game Jam & Hackathon: ${jamCount}, Featured: ${featuredCount}`)
console.log('Negative checks passed (no Midnight Overdrive, Water Bug, Life Socks, codingyourpain.itch.io)')
