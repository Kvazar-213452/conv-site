'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ArrowLeft} from 'lucide-react';
import {SaveTool} from './SavedTools';

export default function ToolBar(){
  const path=usePathname();
  if(!/^\/tools\/[a-z0-9-]+$/.test(path))return null;
  const slug=path.split('/')[2];
  const title=slug.split('-').map(word=>/^(json|pdf|jpg|html|xml|css|csv|qr|png|heic|ocr|sql|ai|seo|url)$/.test(word)?word.toUpperCase():word[0]?.toUpperCase()+word.slice(1)).join(' ');
  return <div className="tool-nav"><Link prefetch={false} href="/tools"><ArrowLeft size={16}/>All tools</Link><SaveTool title={title} slug={slug} label/></div>;
}
