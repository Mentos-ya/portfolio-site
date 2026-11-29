import type { MetadataRoute } from 'next'
import { SITE_URL, SITE_PAGES } from '@/data/site'

// sitemap.xml: список страниц для Google и Яндекса
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    priority: path === '/' ? 1 : 0.7,
  }))
}
