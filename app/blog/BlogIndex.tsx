"use client";
import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {ArrowUpRight,ArrowRight,Search,BookOpen} from 'lucide-react';
import {blogTopics,blogDate,type BlogTopic} from '@/lib/blog-presentation';
import type {BlogPost} from '@/lib/blog-catalog';
export default function BlogIndex({posts:blogPosts}:{posts:BlogPost[]}){
  const featured=blogPosts.find(p=>p.slug==='read-har-network-requests')!;
  const [query,setQuery]=useState(''),[topic,setTopic]=useState<BlogTopic>('All topics');
  const posts=blogPosts.filter(p=>(topic==='All topics'||p.topic===topic)&&(!query.trim()||[p.title,p.description,p.topic].join(' ').toLowerCase().includes(query.trim().toLowerCase())));
  return <div className="journal-index">
    <header className="journal-intro">
      <div><h1>Practical <span>guides</span></h1><p>Step-by-step examples for files, data, design and more.</p></div>
      <label className="journal-search"><Search size={19}/><span className="sr-only">Search articles</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${blogPosts.length} guides…`} id="blog-search"/></label>
    </header>
    {!query.trim() && topic==='All topics' && <Link prefetch={false} href={'/blog/'+featured.slug} className="journal-feature" aria-label={'Read '+featured.title}><div className="journal-feature-image"><Image unoptimized src={featured.image} alt={featured.alt} width={1200} height={750} preload/><span className="journal-feature-label">EDITOR’S PICK</span></div><div className="journal-feature-copy"><span className="journal-tag">{featured.topic}</span><h2>{featured.title}</h2><p>{featured.description}</p><div className="journal-meta"><span>{featured.minutes} min read</span><span>Practical guide</span></div><span className="journal-read">Read the guide <ArrowUpRight size={20}/></span></div></Link>}
    <section className="journal-library" aria-labelledby="journal-library-heading"><h2 id="journal-library-heading">Browse by topic</h2>
    <div className="journal-topics" role="group" aria-label="Filter articles by topic">{blogTopics.map(t=><button type="button" key={t} aria-pressed={topic===t} onClick={()=>setTopic(t)}>{t}</button>)}</div>
    <p className="journal-count" aria-live="polite">{posts.length} {posts.length===1?'guide':'guides'}{query.trim()?' matching “'+query.trim()+'”':''}</p>
    <div className="journal-grid">{posts.map(p=><Link prefetch={false} className="journal-card" href={'/blog/'+p.slug} key={p.slug}><div className="journal-card-copy"><div className="journal-meta"><span className="journal-topic">{p.topic}</span><span>{p.minutes?p.minutes+' min read':'Reference'}</span></div><h3>{p.title}</h3><p>{p.description}</p>{p.date&&<time dateTime={p.date}>{blogDate(p.date)}</time>}</div></Link>)}</div>
    {!posts.length&&<div className="journal-empty"><BookOpen size={32}/><h3>No guides found</h3><p>Try a broader term or another topic.</p><button type="button" onClick={()=>{setQuery('');setTopic('All topics');}}>Show all guides</button></div>}
    </section><aside className="journal-tools"><div><h2>Find the tools in these guides</h2></div><Link prefetch={false} href="/tools">Browse all tools <ArrowRight size={18}/></Link></aside>
  </div>;
}
