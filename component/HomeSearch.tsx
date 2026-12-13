'use client';
import {useRouter} from 'next/navigation';
import {useRef, useState} from 'react';
import {ArrowRight, Search} from 'lucide-react';

type Result = {slug:string; title:string};
export default function HomeSearch({count}:{count:number}) {
  const router=useRouter();
  const [tools,setTools]=useState<Result[]>([]);
  const [query,setQuery]=useState('');
  const [active,setActive]=useState(-1);
  const [focused,setFocused]=useState(false);
  const [error,setError]=useState(false);
  const loading=useRef(false);
  async function load(){
    if(loading.current || tools.length)return;
    loading.current=true;
    try{
      const response=await fetch('/tool-index.json');
      if(!response.ok)throw Error();
      setTools(await response.json());
      setError(false);
    } catch {setError(true);}
    finally{loading.current=false;}
  }
  const terms=query.trim().toLowerCase().split(/[\s-]+/).filter(Boolean);
  const results=terms.length ? tools.filter(tool=>terms.every(term=>
    (tool.slug+' '+tool.title.toLowerCase()).includes(term)
  )).sort((a,b)=>a.title.length-b.title.length).slice(0,6) : [];
  const open=focused && terms.length>0;
  return <form className="home-search" action="/tools" role="search"
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}
    onSubmit={e=>{if(results[active]){e.preventDefault();router.push('/tools/'+results[active].slug);}}}>
    <Search size={23} strokeWidth={2}/>
    <input id="home-search" name="q" aria-label="Search tools" placeholder={'Search '+count+' tools…'} autoComplete="off"
      value={query} onChange={e=>{setQuery(e.target.value);setFocused(true);setActive(-1);void load();}}
      onFocus={()=>{setFocused(true);void load();}} role="combobox" aria-expanded={open} aria-controls={open?'suggestions':undefined}
      aria-activedescendant={open && results[active]?'match-'+active:undefined}
      onKeyDown={e=>{
        if(e.key==='Escape'){setFocused(false);setActive(-1);return;}
        if(results.length && (e.key==='ArrowDown'||e.key==='ArrowUp')){
          e.preventDefault();setFocused(true);
          setActive(e.key==='ArrowDown'?(active+1)%results.length:active<=0?results.length-1:active-1);
        }
      }}/>
    {!query && <kbd>/</kbd>}
    <button aria-label="Search all tools"><ArrowRight size={22}/></button>
    {open && <div className="suggestions" id="suggestions" role="listbox" aria-label="Matching tools">
      {results.map((tool,index)=><a key={tool.slug} id={'match-'+index} role="option" aria-selected={active===index}
        href={'/tools/'+tool.slug}>{tool.title}<ArrowRight size={16}/></a>)}
      {!results.length && <span role="option" aria-selected={false}>{error?'Press Enter to search the directory':tools.length?'No matching titles. Press Enter to search descriptions.':'Searching…'}</span>}
    </div>}
  </form>;
}
