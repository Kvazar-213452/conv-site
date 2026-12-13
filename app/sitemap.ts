import type { MetadataRoute } from 'next';
import { toolCatalog, toolCategories } from '@/lib/tool-catalog';
import { growthTools } from '@/lib/growth-tools';
import { blogPosts } from '@/lib/blog-catalog';
import { MAIN_DOMEN_NO } from '@/lib/config';
import { comparisons } from '@/lib/comparisons';

export default function sitemap(): MetadataRoute.Sitemap {
  const modified = new Map(growthTools.map(tool => [tool.slug, tool.modified]));
  const pages = ['/', '/tools', '/blog', '/contacts', '/privacy-policy', '/terms-of-service',
    ...toolCategories.map(category => '/tools/category/' + category.id),
    ...comparisons.map(item => '/compare/' + item.slug)];
  return [
    ...pages.map(path => ({ url: MAIN_DOMEN_NO + path })),
    ...toolCatalog.map(tool => ({
      url: MAIN_DOMEN_NO + tool.href,
      lastModified: modified.get(tool.slug),
    })),
    ...blogPosts.map(post => ({
      url: MAIN_DOMEN_NO + '/blog/' + post.slug,
      lastModified: post.date ?? undefined,
      images: [MAIN_DOMEN_NO + post.image],
    })),
  ];
}
