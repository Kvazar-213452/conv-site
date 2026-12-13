import Link from 'next/link';
import type { GrowthTool } from '@/lib/growth-tools';
import '@/style/main.css';

export default function ServerToolGuide({tool}:{tool:GrowthTool}) {
  return <section className="seo-content">
    <nav aria-label="Breadcrumb" style={{fontSize:'0.875rem',marginBottom:'1.5rem',color:'var(--text-secondary, #666)'}}>
      <Link prefetch={false} href="/" style={{color:'inherit'}}>Home</Link><span style={{margin:'0 .5rem'}}>/</span>
      <Link prefetch={false} href="/tools/category/files" style={{color:'inherit'}}>PDF, photos &amp; media</Link><span style={{margin:'0 .5rem'}}>/</span><span>{tool.title}</span>
    </nav>
    <h2>How to use {tool.title}</h2><ol>{tool.steps.map(step=><li key={step}>{step}</li>)}</ol>
    {tool.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
    {tool.example&&<><h3>Example input</h3><pre className="output-pre">{tool.example}</pre></>}
    <h2>{tool.faq.question}</h2><p>{tool.faq.answer}</p>
    <h3>Is my file uploaded?</h3><p>Your input is sent to this site’s conversion API only after you start the conversion. It is processed for that request, and no conversion history is saved.</p>
    <h3>Related tools</h3><ul>{tool.related.map(path=><li key={path}><Link prefetch={false} href={path.startsWith('/') ? path : '/tools/' + path}>{path.split('/').at(-1)!.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ')}</Link></li>)}</ul>
    <p><Link prefetch={false} href="/">Browse all free tools</Link></p>
  </section>;
}
