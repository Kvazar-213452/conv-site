import { notFound, permanentRedirect } from 'next/navigation';
import { FREE_TOOL_SLUGS } from '@/lib/free-tool-slugs';

export const dynamicParams = false;
export function generateStaticParams() {
  return FREE_TOOL_SLUGS.map(slug => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!FREE_TOOL_SLUGS.some(value => value === slug)) notFound();
  permanentRedirect('/tools/' + slug);
}
