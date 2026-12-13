import { MAIN_DOMEN } from '@/lib/config';
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: [MAIN_DOMEN + 'sitemap.xml', MAIN_DOMEN + 'image-sitemap.xml'],
  };
}
