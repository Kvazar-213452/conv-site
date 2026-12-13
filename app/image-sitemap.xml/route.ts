import { MAIN_DOMEN_NO as SITE } from '@/lib/config';
import { blogPosts, blogVisual } from '@/lib/blog-catalog';

export const dynamic = 'force-static';

export function GET() {
  const articles = blogPosts.map(article => {
    const visual = blogVisual(article.slug);
    return `  <url>
    <loc>${SITE}/blog/${esc(article.slug)}</loc>
    <image:image>
      <image:loc>${SITE}${esc(visual.image)}</image:loc>
    </image:image>
  </url>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${articles.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}

function esc(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
