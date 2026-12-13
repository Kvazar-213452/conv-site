import { growthTools } from '@/lib/growth-tools';
import ImageWorkbenchClient from './ImageWorkbenchClient';

export default function ImageWorkbench({ slug }: { slug: string }) {
  const tool = growthTools.find(item => item.slug === slug);
  if (!tool) throw new Error('Unknown tool: ' + slug);
  return <ImageWorkbenchClient tool={tool} />;
}
