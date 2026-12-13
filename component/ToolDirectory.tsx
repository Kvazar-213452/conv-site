"use client";
import { useEffect, useRef, useState } from 'react';
import {matchScore, searchTerms} from '@/lib/tool-search';
import CategoryIcon from './CategoryIcon';
import { Search, X } from 'lucide-react';
import { toolCategories } from '@/lib/tool-categories';
import type { CatalogTool } from '@/lib/tool-catalog';
export default function ToolDirectory({ tools }: { tools: CatalogTool[] }) {
  const [query, setQuery] = useState(''), [category, setCategory] = useState('all'), [sort, setSort] = useState('name'), [recentOnly, setRecentOnly] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const query = new URLSearchParams(location.search).get('q');
    if (query) {
      const field = input.current;
      const frame = requestAnimationFrame(() => { setQuery(query); field?.focus(); });
      return () => cancelAnimationFrame(frame);
    }
    if(location.hash === '#tool-search') input.current?.focus();
  }, []);
  const terms = searchTerms(query);
  const ranked = tools.filter(t=>(category==='all'||category===t.category)&&(!recentOnly||t.recent))
    .map(tool=>({tool,score:matchScore(tool,terms)})).filter(item=>item.score>=0)
    .sort((a,b)=>a.score-b.score||(sort==='new'?Number(b.tool.recent)-Number(a.tool.recent):0)||a.tool.title.localeCompare(b.tool.title,'en'));
  const filtered = ranked.map(item=>item.tool);
  function reset() { setQuery(''); setCategory('all'); setRecentOnly(false); }
  return <section id="tools" className="tool-directory" aria-label="Tool directory">
    <div className="directory-search"><Search size={22} aria-hidden="true" /><label className="visually-hidden" htmlFor="tool-search">Search tools by name, file type, or task</label><input id="tool-search" type="search" ref={input} value={query} placeholder='Try "merge PDF" or "convert HEIC"…' autoComplete="off" onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setQuery(''); }} />{query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={18} /></button> : <kbd aria-hidden="true">/</kbd>}</div>
    <p className="directory-search-help">Press <kbd>/</kbd> to focus search; press Escape to clear it.</p>
    <div className="directory-layout">
      <nav className="directory-categories" aria-label="Tool categories"><button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}><span>All tools</span><span>{tools.length}</span></button>{toolCategories.map(c => <button type="button" key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}><span>{c.name}</span><span>{tools.filter(t => t.category === c.id).length}</span></button>)}</nav>
      <div className="directory-results" id="tool-results">
        <div className="directory-toolbar"><p role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'tool' : 'tools'}{terms.length || category !== 'all' || recentOnly ? ' found' : ' to explore'}</p><div><label className="directory-recent"><input type="checkbox" checked={recentOnly} onChange={e => setRecentOnly(e.target.checked)} /> Recently added</label><label className="visually-hidden" htmlFor="tool-sort">Sort tools</label><select id="tool-sort" value={sort} onChange={e => setSort(e.target.value)}><option value="name">Name A–Z</option><option value="new">Recent first</option></select></div></div>
        {!filtered.length && <div className="directory-empty"><Search size={28} aria-hidden="true" /><h3>No tools match your search</h3><p>Try a shorter phrase or choose another category.</p><button type="button" className="btn-secondary" onClick={reset}>Clear filters</button></div>}
        {terms.length>0 ? <div className="search-matches">
          {ranked.map(({tool,score},index)=>{
            const categoryInfo=toolCategories.find(item=>item.id===tool.category);
            const top=index===0&&score<=2;
            return <a className={'directory-card task-result'+(top?' best-match':'')} key={tool.slug} href={tool.href}>
              <span className="directory-category-symbol" aria-hidden="true"><CategoryIcon id={tool.category}/></span>
              <div><small>{top?'Top match · ':''}{categoryInfo?.name}</small>
                <h3>{tool.title}</h3><p>{tool.description}</p></div>
              <span aria-hidden="true">→</span>
            </a>;
          })}
        </div> :
        <div className="directory-groups">{toolCategories.map(c => {
          const matches = filtered.filter(t => t.category === c.id); if (!matches.length) return null;
          return <details className="directory-group" key={`${c.id}-${category}-${!!terms.length}-${recentOnly}`} open={terms.length > 0 || category !== 'all' || recentOnly || undefined}>
            <summary><span className="directory-category-symbol" aria-hidden="true"><CategoryIcon id={c.id}/></span><span className="directory-group-title"><span>{c.name} <small>{matches.length}</small></span><span>{c.description}</span></span><span className="directory-chevron" aria-hidden="true">+</span></summary>
            <div className="directory-card-grid">{matches.map(tool => <a className="directory-card" key={tool.slug} href={tool.href}><div><h3>{tool.title}</h3>{tool.recent && <span className="directory-new">NEW</span>}</div><p>{tool.description}</p><span className="directory-open">Open tool <span aria-hidden="true">→</span></span></a>)}</div>
          </details>;
        })}</div>}
        <noscript><p>Open any category above to browse its tools. Search and filters require JavaScript.</p></noscript>
      </div>
    </div>
  </section>;
}
