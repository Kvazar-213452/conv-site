'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { BookOpen, Check, ChevronDown, LayoutGrid, Menu, Moon, Search, Sun } from 'lucide-react';
import { SavedTools } from './SavedTools';
import { THEMES } from '@/lib/const';
import '@/style/header.css';

export default function Header() {
  const router = useRouter();
  const path = usePathname();
  const header = useRef<HTMLElement>(null);
  useEffect(()=>{
    function close(event:Event) {
      header.current?.querySelectorAll('details[open]').forEach(menu=>{
        if (!(event.target instanceof Node && menu.contains(event.target)) || (event.target instanceof Element && event.target.closest('a'))) menu.removeAttribute('open');
      });
    }
    function shortcut(event:KeyboardEvent) {
      if(event.key==='Escape') header.current?.querySelectorAll('details[open]').forEach(menu=>menu.removeAttribute('open'));
      if(event.key!=='/' || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
      if(event.target instanceof HTMLElement && (event.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)))return;
      event.preventDefault();
      const input=document.getElementById('home-search') ?? document.getElementById('tool-search');
      if(input)input.focus(); else router.push('/tools#tool-search');
    }
    document.addEventListener('click',close);
    document.addEventListener('keydown',shortcut);
    return ()=>{document.removeEventListener('click',close);document.removeEventListener('keydown',shortcut);};
  },[router]);
  const navigation = <>
    <Link prefetch={false} href="/tools" aria-current={path.startsWith('/tools')?'page':undefined}><LayoutGrid size={17}/>All tools</Link>
    <Link prefetch={false} href="/blog" aria-current={path.startsWith('/blog')?'page':undefined}><BookOpen size={18}/>Guides</Link>
  </>;
  return <header className="site-head" ref={header}>
    <div className="head-inner">
      <Link prefetch={false} href="/" className="wordmark" aria-label="converterdevtools"><i/>converter<span>devtools</span></Link>
      <nav className="head-nav" aria-label="Main navigation">{navigation}</nav>
      <div className="head-actions">
        {path!=='/' && path!=='/tools' && <Link prefetch={false} className="nav-action head-search" href="/tools#tool-search" aria-label="Search tools"><Search size={18}/><kbd>/</kbd></Link>}
        <SavedTools/>
        <details className="theme-picker">
          <summary aria-label="Choose theme"><Sun className="day" size={20}/><Moon className="night" size={19}/><ChevronDown size={14}/></summary>
          <div className="head-popover">
            {Object.entries(THEMES).map(([id,theme])=><button key={id} data-choice={id} onClick={e=>{
              document.documentElement.dataset.theme=id;
              try { localStorage.setItem('theme',id); } catch {}
              e.currentTarget.closest('details')?.removeAttribute('open');
            }}><i/>{theme.label}<Check size={16}/></button>)}
          </div>
        </details>
        <details className="compact-menu">
          <summary aria-label="Navigation"><Menu size={22}/></summary>
          <nav className="head-popover" aria-label="Mobile navigation">{navigation}<Link prefetch={false} href="/contacts">Contact</Link></nav>
        </details>
      </div>
    </div>
  </header>;
}
