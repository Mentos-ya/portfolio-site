import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/data/site'

// robots.txt: поисковикам можно всё, карта сайта — на главном адресе
export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
