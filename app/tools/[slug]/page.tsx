import type { Metadata } from 'next';
import GeneratedGrowthPage, { generatedGrowthMetadata } from '@/component/GeneratedGrowthPage';
import { MORE_FILE_SLUGS } from '@/lib/file-conversion-slugs.mjs';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return MORE_FILE_SLUGS.map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return generatedGrowthMetadata(slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <GeneratedGrowthPage slug={slug} />;
}
