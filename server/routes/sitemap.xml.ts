import { queryCollection } from '@nuxt/content/server'
import { normalizeSiteUrl } from '../../shared/utils/site'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const baseUrl = normalizeSiteUrl(config.public.siteUrl)
  const today = new Date().toISOString().slice(0, 10)

  const [academicItems, projectItems] = await Promise.all([
    queryCollection(event, 'academic').select('path').all(),
    queryCollection(event, 'projects').select('path').all(),
  ])

  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/projects`,
    `${baseUrl}/contact`,
    ...academicItems.map((item) => `${baseUrl}${item.path}`).sort(),
    ...projectItems.map((item) => `${baseUrl}${item.path}`).sort(),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>`

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=86400')
  return xml
})
