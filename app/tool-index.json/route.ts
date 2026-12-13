import {toolCatalog} from '@/lib/tool-catalog';

export const dynamic = 'force-static';
export function GET(){
  return Response.json(toolCatalog.map(({slug,title})=>({slug,title})),{
    headers:{'Cache-Control':'public, max-age=3600, stale-while-revalidate=86400'}
  });
}
