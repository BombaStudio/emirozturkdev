import fs from 'node:fs'
import path from 'node:path'

function listSlugs(subDir: string): string[] {
  const target = path.join(process.cwd(), 'content', subDir)
  if (!fs.existsSync(target)) return []
  return fs
    .readdirSync(target)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''))
    .sort()
}

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const baseUrl = (config.public.siteUrl || 'https://emirozturkdev.vercel.app').replace(/\/$/, '')
  const today = new Date().toISOString().slice(0, 10)

  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/projects`,
    `${baseUrl}/contact`,
    ...listSlugs('academic').map((slug) => `${baseUrl}/academic/${slug}`),
    ...listSlugs('projects').map((slug) => `${baseUrl}/projects/${slug}`),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (loc) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>`

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})
