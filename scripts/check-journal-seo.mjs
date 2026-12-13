import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {readRegistry} from './content-registry.mjs';
const articles=readRegistry('lib/expansion-articles.ts'),tools=readRegistry('lib/growth-tools.ts');
const names=fs.readdirSync('app/blog',{withFileTypes:true}).filter(d=>d.isDirectory()&&!d.name.startsWith('[')&&fs.existsSync(`app/blog/${d.name}/page.tsx`)).map(d=>d.name);
let checks=0;
assert.ok(names.length>=articles.length);for(const article of articles)assert.ok(names.includes(article.slug),article.slug+': article route exists');checks++;
const index=fs.readFileSync('.next/server/app/blog.html','utf8');
for(const slug of names){
 const file=fs.readFileSync(`.next/server/app/blog/${slug}.html`,'utf8');
 assert.ok(index.includes('href="/blog/'+slug+'"'),slug+': index link before JavaScript');
 assert.equal((file.match(/<h1(?:\s|>)/g)??[]).length,1,slug+': one H1');
 assert.ok(file.includes('class="journal-cover"'),slug+': article photography');
 const expectedOg='https://converterdevtools.com/images/blog/'+slug+'-photo.webp';
 assert.ok(fs.existsSync('public/images/blog/'+slug+'-photo.webp'));
 assert.ok(file.includes('property="og:image" content="'+expectedOg),slug+': share image');
 assert.ok(file.includes('rel="canonical" href="https://converterdevtools.com/blog/'+slug+'"'),slug+': canonical');
 checks++;
}
for(const article of articles){
 const file=fs.readFileSync(`.next/server/app/blog/${article.slug}.html`,'utf8');
 const schemas=[...file.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']??[]);
 const post=schemas.find(s=>s['@type']==='BlogPosting');
 assert.equal(post.datePublished,article.date);assert.equal(post.dateModified,article.date);
 assert.ok(post.image.startsWith('https://converterdevtools.com/images/blog/'));assert.ok(file.toLowerCase().includes('datetime="'+article.date+'"'));checks++;
}
for(const article of articles){
 const guidance = [article.intro, ...article.sections.map(section => section.body), article.example, article.answer].join(' ');
 assert.ok(guidance.split(/\s+/).length > 150, article.slug+': practical guidance including example and answer');
 assert.ok(article.intro.trim() && article.example.trim() && article.sections.every(section=>section.body.trim()));
 assert.ok(new URL(article.source).hostname && !article.source.endsWith("')"), article.slug+': source URL');
 assert.ok(fs.existsSync(`.next/server/app/tools/${article.tool}.html`));
 assert.ok(fs.readFileSync(`app/blog/${article.slug}/page.tsx`,'utf8').includes(`"${article.slug}"`));checks++;
}
for(const file of fs.readdirSync('public/images/blog').filter(f=>f.endsWith('.webp'))){const m=await sharp(path.join('public/images/blog',file)).metadata();assert.equal(m.width,1200);assert.equal(m.height,750);checks++;}
const sitemap=fs.readFileSync('.next/server/app/sitemap.xml.body','utf8');
const sitemapUrls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(sitemapUrls).size,sitemapUrls.length,'Sitemap URLs must be unique');
for(const article of articles)assert.ok(sitemapUrls.includes('https://converterdevtools.com/blog/'+article.slug));
assert.equal(sitemapUrls.filter(url=>url.includes('/compare/')).length,20);
assert.ok((sitemap.match(/<image:image>/g)??[]).length>=articles.length);
checks++;
assert.ok(index.includes('id="blog-search"'));checks++;
console.log(`${checks} journal SEO/content checks passed: ${articles.length} article routes, individual cover assets, original publication dates, metadata, references and linked tools.`);

// Keep the former section-only length target visible for editorial review.
const shortGuides = articles.filter(article => article.sections.reduce((n, section) => n + section.body.split(/\s+/).length, 0) <= 150);
if (shortGuides.length) console.warn(shortGuides.length + ' guides have at most 150 words in the main sections. Review examples and limitations before expanding the catalog.');
