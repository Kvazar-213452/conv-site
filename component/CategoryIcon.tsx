import {Calculator,CodeXml,Database,Globe,Hash,Images,LayoutGrid,LockKeyhole,Palette,Sparkles,Type} from 'lucide-react';
import type {ToolCategory} from '@/lib/tool-categories';

const icons = {files:Images,numbers:Calculator,data:Database,code:CodeXml,text:Type,encoding:Hash,security:LockKeyhole,web:LayoutGrid,live:Globe,ai:Sparkles,css:Palette};

export default function CategoryIcon({id}:{id:ToolCategory}) {
  const Icon=icons[id];
  return <Icon size={21} aria-hidden="true"/>;
}
