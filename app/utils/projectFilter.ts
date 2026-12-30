import {
  CATEGORY_OPTIONS,
  PROJECT_CATEGORIES,
  CATEGORY_ICON_MAP,
  type ProjectCategory,
} from '../../shared/utils/categories'

export { CATEGORY_OPTIONS, PROJECT_CATEGORIES, CATEGORY_ICON_MAP, type ProjectCategory }

export type CategoryFilter = ProjectCategory | 'All'

export function categoryToSlug(category: string): string {
  const match = CATEGORY_OPTIONS.find((item) => item.label === category)
  return match ? match.slug : 'all'
}

export function slugToCategory(slug: string | undefined): CategoryFilter {
  if (!slug || slug === 'all') return 'All'
  const match = CATEGORY_OPTIONS.find((item) => item.slug === slug)
  return match ? match.label : 'All'
}

export interface FilterableProject {
  id?: string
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

function toSortableDate(date: string): string {
  return date.length === 7 ? `${date}-01` : date
}

export function sortProjectsChronologically<T extends FilterableProject>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const da = toSortableDate(a.date)
    const db = toSortableDate(b.date)
    if (db !== da) return db.localeCompare(da)
    if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1
    return a.title.localeCompare(b.title, 'en')
  })
}

export function buildSearchHaystack(project: FilterableProject): string {
  return [
    project.title,
    project.subtitle || '',
    project.summary,
    ...project.techStack,
    ...project.categories,
  ]
    .join(' ')
    .toLowerCase()
}

export function filterProjects<T extends FilterableProject>(
  sortedItems: T[],
  options: {
    category?: CategoryFilter
    query?: string
    featuredOnly?: boolean
  },
  haystacks?: Map<T, string>,
): T[] {
  const category = options.category && options.category !== 'All' ? options.category : null
  const query = (options.query || '').trim().toLowerCase()
  const featuredOnly = Boolean(options.featuredOnly)

  return sortedItems.filter((project) => {
    if (featuredOnly && !project.featured) return false
    if (category && !project.categories.includes(category)) return false
    if (query) {
      const text = haystacks?.get(project) ?? buildSearchHaystack(project)
      if (!text.includes(query)) return false
    }
    return true
  })
}

export function groupProjectsByYear<T extends FilterableProject>(items: T[]): Array<{ year: number; projects: T[] }> {
  const groups = new Map<number, T[]>()
  for (const item of items) {
    const existing = groups.get(item.year)
    if (existing) existing.push(item)
    else groups.set(item.year, [item])
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, projects]) => ({ year, projects }))
}

export function countByCategory<T extends FilterableProject>(items: T[]): Record<string, number> {
  const counts: Record<string, number> = { All: items.length }
  for (const option of CATEGORY_OPTIONS) {
    counts[option.label] = 0
  }
  for (const item of items) {
    for (const category of item.categories) {
      if (category in counts) counts[category]! += 1
    }
  }
  return counts
}

export function formatProjectDate(date: string): string {
  return date.length >= 7 ? date.slice(0, 7) : date
}
