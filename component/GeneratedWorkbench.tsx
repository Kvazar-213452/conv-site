'use client';
import dynamic from 'next/dynamic';
import type { GrowthTool } from '@/lib/growth-tools';

// Split at the client boundary so each page loads only its own editor.
const GrowthWorkbench = dynamic(() => import('./GrowthWorkbenchClient'));
const ServerWorkbench = dynamic(() => import('./ServerWorkbenchClient'));
const ApiLookupWorkbench = dynamic(() => import('./ApiLookupWorkbench'));
const DeepSeekWorkbench = dynamic(() => import('./DeepSeekWorkbench'));
const RequestedImageWorkbench = dynamic(() => import('./RequestedImageWorkbench'));
const PdfPasswordWorkbench = dynamic(() => import('./PdfPasswordWorkbench'));
const ImageWorkbench = dynamic(() => import('./ImageWorkbenchClient'));
const RequestedInteractiveWorkbench = dynamic(() => import('./RequestedInteractiveWorkbench'));
const PhotoCollageWorkbench = dynamic(() => import('./PhotoCollageWorkbench'));

export default function GeneratedWorkbench({ tool }: { tool: GrowthTool }) {
  const { slug } = tool;
  if (slug === 'pdf-password-protector' || slug === 'pdf-unlock') return <PdfPasswordWorkbench tool={tool} />;
  if (slug === 'image-upscaler') return <ImageWorkbench tool={tool} />;
  if (slug === 'photo-collage-maker') return <PhotoCollageWorkbench tool={tool} />;
  if (['color-palette-from-image', 'favicon-from-image', 'image-background-remover'].includes(slug)) {
    return <RequestedImageWorkbench tool={tool} />;
  }
  if (['text-to-speech', 'html-to-pdf', 'meme-generator', 'youtube-thumbnail-maker', 'signature-generator', 'gif-to-mp4', 'invoice-template', 'receipt-maker'].includes(slug)) {
    return <RequestedInteractiveWorkbench tool={tool} />;
  }
  if (tool.ai) return <DeepSeekWorkbench tool={tool} />;
  if (tool.api) return <ApiLookupWorkbench tool={tool} />;
  if (tool.server) return <ServerWorkbench slug={slug} tool={tool} />;
  return <GrowthWorkbench tool={tool} />;
}
