import type { Metadata } from 'next';
import GeneratedWorkbench from './GeneratedWorkbench';
import { growthTools } from '@/lib/growth-tools';
import { GrowthGuide } from './GrowthGuide';
import { pageMetadata, PageSchema } from './ContentSeo';

export function generatedGrowthMetadata(slug: string): Metadata {
  const tool = growthTools.find(item => item.slug === slug);
  if (!tool) throw new Error(`Unknown generated tool route: ${slug}`);
  const metaTitle = tool.title;
  const metaDesc = tool.description;
  return pageMetadata(metaTitle, metaDesc, `/tools/${slug}`);
}

export default function GeneratedGrowthPage({ slug }: { slug: string }) {
  const tool = growthTools.find(item => item.slug === slug);
  if (!tool) throw new Error(`Unknown generated tool route: ${slug}`);
  return <>
    <PageSchema title={tool.title} description={tool.description} path={`/tools/${slug}`} kind="tool" date={tool.modified} faq={tool.faq} />
    <GeneratedWorkbench tool={{ ...tool, aiPrompt: undefined }} />
    <GrowthGuide tool={tool} />
  </>;
}
