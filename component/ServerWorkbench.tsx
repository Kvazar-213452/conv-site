'use client';
import { growthTools } from '@/lib/growth-tools';
import ServerWorkbenchClient from './ServerWorkbenchClient';

export default function ServerWorkbench({slug}:{slug:string}) {
  const tool = growthTools.find(item => item.slug === slug)!;
  return <ServerWorkbenchClient slug={slug} tool={tool} />;
}
