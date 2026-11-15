import type { Metadata } from 'next';
import Link from 'next/link';
import ServerWorkbenchClient from '@/component/ServerWorkbenchClient';
import ServerToolGuide from '@/component/ServerToolGuide';
import { fileConversionToolsMore } from '@/lib/file-conversion-tools-more';
import { MORE_FILE_SLUGS } from '@/lib/file-conversion-slugs.mjs';
import { MAIN_DOMEN_NO } from '@/lib/config';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return MORE_FILE_SLUGS.map(slug => ({ slug }));
}

function getTool(slug:string) {
  const tool=fileConversionToolsMore.find(item=>item.slug===slug);
  if(!tool) throw new Error(`Unknown file conversion route: ${slug}`);
  return tool;
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const {slug}=await params,tool=getTool(slug);
  const title=`Free ${tool.title} Online — No Sign-Up`;
  const description=`Use ${tool.title} for free online. ${tool.description} No download or registration required.`.slice(0,160);
  const path=`/tools/${slug}`,url=MAIN_DOMEN_NO+path,image=url+'/opengraph-image';
  return {title,description,alternates:{canonical:url,types:{'application/rss+xml':MAIN_DOMEN_NO+'/feed.xml'}},robots:{index:true,follow:true},openGraph:{title,description,url,type:'website',images:[{url:image,width:1200,height:630,alt:title}]},twitter:{card:'summary_large_image',title,description,images:[image]}};
}

export default async function Page({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params,tool=getTool(slug),url=MAIN_DOMEN_NO+'/tools/'+slug;
  const graph={'@context':'https://schema.org','@graph':[
    {'@type':'WebApplication','@id':url+'#app',name:tool.title,description:tool.description,url,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript and a modern browser',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'PDF, photos & media',item:MAIN_DOMEN_NO+'/tools/category/files'},{'@type':'ListItem',position:2,name:tool.title,item:url}]},
    {'@type':'FAQPage',mainEntity:[{'@type':'Question',name:tool.faq.question,acceptedAnswer:{'@type':'Answer',text:tool.faq.answer}}]},
  ]};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replace(/</g,'\\u003c')}} />
    <ServerWorkbenchClient slug={slug} tool={tool} />
    <ServerToolGuide tool={tool} />
    <Link className="visually-hidden" href="/tools/category/files">Browse PDF, photo and media tools</Link>
  </>;
}
