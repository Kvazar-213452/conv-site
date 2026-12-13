import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight, ArrowUpRight, Braces, Camera, Crop, FileStack, FileText, ImageDown, LayoutGrid, LockKeyhole, QrCode, ScanText, Zap} from 'lucide-react';
import CategoryIcon from '@/component/CategoryIcon';
import {toolCatalog, toolCategories} from '@/lib/tool-catalog';
import {blogPosts} from '@/lib/blog-catalog';
import HomeSearch from '@/component/HomeSearch';
import {SaveTool} from '@/component/SavedTools';
import '@/style/main.css';
import '@/style/homepage.css';

const favorites = [
  ['pdf-merger','Merge PDF','Combine multiple PDFs into one file.',FileStack,'red'],
  ['image-compressor','Image Compressor','Reduce image size for faster loading.',ImageDown,'mint'],
  ['json-formatter','JSON Formatter','Format and validate JSON data.',Braces,'violet'],
  ['qr-code-generator','QR Code Generator','Create a QR code from a link or text.',QrCode,'blue'],
  ['image-resizer','Image Resizer','Resize images to exact dimensions.',Crop,'gold'],
  ['word-counter','Word Counter','Count words and characters.',ScanText,'pink'],
] as const;
const reads = ['how-to-merge-pdf-files-online','how-to-convert-heic-to-jpg','how-to-format-json'].map(slug=>blogPosts.find(post=>post.slug===slug)!);

export default function HomePage() {
  return <div className="front-page">
    <section className="intro" aria-labelledby="home-heading">
      <div className="intro-copy">
        <h1 id="home-heading">Everyday tools.<br/><span>One click away.</span></h1>
        <p>Convert files, edit images, format code and more.<br/>All free, no sign-up required.</p>
        <HomeSearch count={toolCatalog.length}/>
        <div className="try-links">Try
          <Link prefetch={false} href="/tools/word-to-pdf"><FileText size={14}/>Word to PDF</Link>
          <Link prefetch={false} href="/tools/heic-to-jpg"><Camera size={14}/>HEIC to JPG</Link>
          <Link prefetch={false} href="/tools/password-generator"><LockKeyhole size={14}/>Password generator</Link>
        </div>
      </div>
      <div className="keypad"><Image src="/keypad.svg" alt="" width={570} height={395} unoptimized preload/></div>
    </section>
    <section className="front-section" aria-labelledby="popular">
      <div className="section-title"><h2 id="popular"><Zap size={27} fill="#ffce51" strokeWidth={2}/>Popular tools</h2>
        <Link prefetch={false} href="/tools">View all tools <ArrowRight size={17}/></Link>
      </div>
      <div className="favorite-grid">{favorites.map(([slug,title,summary,Icon,color])=>
        <article className="tool-tile" key={slug}>
          <div className={'tool-pic '+color}><Icon size={25} strokeWidth={2}/></div>
          <div><h3><Link prefetch={false} href={'/tools/'+slug}>{title}</Link></h3><p>{summary}</p></div>
          <SaveTool slug={slug} title={title}/>
        </article>)}</div>
    </section>
    <section id="tools" className="front-section" aria-labelledby="categories">
      <div className="section-title"><h2 id="categories"><LayoutGrid size={24}/>Browse by category</h2></div>
      <div className="shelf">{toolCategories.map(category=>{
        return <Link prefetch={false} key={category.id} href={'/tools/category/'+category.id}><CategoryIcon id={category.id}/>{category.name}
          <span>{toolCatalog.filter(item=>item.category===category.id).length}</span></Link>;
      })}<Link prefetch={false} className="all-link" href="/tools">All {toolCatalog.length} tools <ArrowRight size={18}/></Link></div>
    </section>
    <section className="front-section">
      <div className="section-title"><h2>Practical guides</h2><Link prefetch={false} href="/blog">All guides <ArrowRight size={17}/></Link></div>
      <div className="home-reads">{reads.map(post=><Link prefetch={false} href={'/blog/'+post.slug} key={post.slug}>
        <span>{post.topic}<ArrowUpRight size={18}/></span><h3>{post.title}</h3><p>{post.description}</p>
      </Link>)}</div>
    </section>
  </div>;
}
