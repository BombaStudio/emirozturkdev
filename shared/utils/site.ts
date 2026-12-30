export const DEFAULT_SITE_URL = 'https://emirozturkdev.vercel.app'

export function normalizeSiteUrl(url?: string): string {
  return (url || DEFAULT_SITE_URL).replace(/\/+$/, '')
}
