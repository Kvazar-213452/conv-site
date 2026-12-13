'use client';
import Link from 'next/link';
import { useRef, useSyncExternalStore } from 'react';
import { Bookmark, X } from 'lucide-react';

type Saved = {slug:string; title:string};
const key = 'converterdevtools.saved';
let fallback = '[]';
function read() {
  try { return localStorage.getItem(key) ?? '[]'; } catch { return fallback; }
}
function parse(value:string): Saved[] {
  try {
    const data = JSON.parse(value);
    return Array.isArray(data) ? data.filter(item => typeof item?.title === 'string' && typeof item.slug === 'string' && /^[a-z0-9-]+$/.test(item.slug)) : [];
  } catch { return []; }
}
function subscribe(update:()=>void) {
  window.addEventListener('storage', update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(key, update);
  };
}
function useSaved() {
  return parse(useSyncExternalStore(subscribe, read, () => '[]'));
}
function toggle(item:Saved) {
  const items = parse(read());
  const others = items.filter(entry => entry.slug !== item.slug);
  fallback = JSON.stringify(others.length === items.length ? [item, ...items] : others);
  try { localStorage.setItem(key, fallback); } catch { /* Session-only when storage is disabled. */ }
  window.dispatchEvent(new Event(key));
}

export function SaveTool({slug, title, label=false}:Saved & {label?:boolean}) {
  const active = useSaved().some(item => item.slug === slug);
  return <button type="button" className="save-tool" aria-pressed={active} aria-label={'Save '+title}
    title={active ? 'Remove from saved tools' : 'Save tool'} onClick={()=>toggle({slug,title})}>
    <Bookmark size={19} fill={active ? 'currentColor':'none'}/>{label && (active ? 'Saved' : 'Save tool')}
  </button>;
}

export function SavedTools() {
  const items = useSaved();
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="nav-action" aria-label="Saved tools" onClick={()=>dialog.current?.showModal()}>
      <Bookmark size={18}/><span>Saved</span>{items.length>0 && <b>{items.length}</b>}
    </button>
    <dialog ref={dialog} className="saved-dialog" aria-labelledby="saved-title"
      onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}>
      <div>
        <div className="saved-heading"><h2 id="saved-title">Saved tools</h2><button aria-label="Close saved tools" onClick={()=>dialog.current?.close()}><X size={21}/></button></div>
        <p>{items.length ? 'Saved in this browser.' : 'Use the bookmark on any tool to keep it here for next time.'}</p>
        {items.map(item=><div className="saved-row" key={item.slug}>
          <Link prefetch={false} onClick={()=>dialog.current?.close()} href={'/tools/'+item.slug}>{item.title}</Link><SaveTool {...item}/>
        </div>)}
        <Link prefetch={false} onClick={()=>dialog.current?.close()} href="/tools" className="browse-saved">Browse all tools →</Link>
      </div>
    </dialog>
  </>;
}
