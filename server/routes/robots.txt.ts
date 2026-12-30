import { normalizeSiteUrl } from '../../shared/utils/site'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const baseUrl = normalizeSiteUrl(config.public.siteUrl)

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=86400')
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /_studio',
    'Disallow: /__nuxt_studio',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n')
})
