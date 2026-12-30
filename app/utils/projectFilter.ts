export type ProjectCategory =
  | 'Web & Full-Stack'
  | 'Oyun & Motor'
  | 'Mobil & AI'
  | 'Web3 & Blockchain'
  | 'Game Jam & Hackathon'

export const CATEGORY_OPTIONS: Array<{ label: ProjectCategory; slug: string }> = [
  { label: 'Web & Full-Stack', slug: 'web-full-stack' },
  { label: 'Oyun & Motor', slug: 'oyun-motor' },
  { label: 'Mobil & AI', slug: 'mobil-ai' },
  { label: 'Web3 & Blockchain', slug: 'web3-blockchain' },
  { label: 'Game Jam & Hackathon', slug: 'game-jam-hackathon' },
]

export function categoryToSlug(category: string): string {
  const match = CATEGORY_OPTIONS.find((item) => item.label === category)
  if (match) return match.slug
  return category
    .toLowerCase()
    .replaceAll('&', '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function slugToCategory(slug: string | undefined): ProjectCategory | 'Tümü' {
  if (!slug || slug === 'tumu' || slug === 'all') return 'Tümü'
  const match = CATEGORY_OPTIONS.find((item) => item.slug === slug || item.label === slug)
  return match ? match.label : 'Tümü'
}

export interface FilterableProject {
  path?: string
  title: string
  subtitle?: string
  summary: string
  date: string
  year: number
  categories: string[]
  featured?: boolean
  techStack: string[]
}

export function sortProjectsChronologically<T extends FilterableProject>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const da = a.date.length === 7 ? `${a.date}-01` : a.date
    const db = b.date.length === 7 ? `${b.date}-01` : b.date
    if (db !== da) return db.localeCompare(da)
    if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1
    return a.title.localeCompare(b.title, 'tr')
  })
}

export function filterProjects<T extends FilterableProject>(
  items: T[],
  options: {
    category?: string
    query?: string
    featuredOnly?: boolean
  },
): T[] {
  const category = options.category && options.category !== 'Tümü' ? options.category : null
  const query = (options.query || '').trim().toLowerCase()
  const featuredOnly = Boolean(options.featuredOnly)

  return sortProjectsChronologically(items).filter((project) => {
    if (featuredOnly && !project.featured) return false
    if (category && !project.categories.includes(category)) return false
    if (query) {
      const haystack = [
        project.title,
        project.subtitle || '',
        project.summary,
        ...project.techStack,
        ...project.categories,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
}

export function groupProjectsByYear<T extends FilterableProject>(items: T[]): Array<{ year: number; projects: T[] }> {
  const groups = new Map<number, T[]>()
  for (const item of items) {
    const existing = groups.get(item.year) || []
    existing.push(item)
    groups.set(item.year, existing)
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, projects]) => ({ year, projects }))
}

export function countByCategory<T extends FilterableProject>(items: T[]): Record<string, number> {
  const counts: Record<string, number> = { Tümü: items.length }
  for (const option of CATEGORY_OPTIONS) {
    counts[option.label] = items.filter((p) => p.categories.includes(option.label)).length
  }
  return counts
}

export function formatProjectDate(date: string): string {
  return date.length >= 7 ? date.slice(0, 7) : date
}
