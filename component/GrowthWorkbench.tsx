import { growthTools } from '@/lib/growth-tools';
import GrowthWorkbenchClient from './GrowthWorkbenchClient';

export default function GrowthWorkbench({ slug }: { slug: string }) {
  const tool = growthTools.find(item => item.slug === slug);
  if (!tool) throw new Error('Unknown tool: ' + slug);
  return <GrowthWorkbenchClient tool={tool} />;
}
