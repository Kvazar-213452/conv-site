import fs from 'node:fs';
import assert from 'node:assert/strict';
import { readRegistry } from './content-registry.mjs';
const registry = name => readRegistry(`lib/expansion-${name}.ts`);
const growth = readRegistry('lib/growth-tools.ts');
for (const [kind, entries] of [['tools', [...registry('tools'), ...growth]], ['blog', registry('articles')]]) {
  for (const entry of entries) {
    const path = `${kind}/${entry.slug}`;
    const html = fs.readFileSync(`.next/server/app/${path}.html`, 'utf8');
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, path + ': one H1');
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(canonicals, ['https://converterdevtools.com/' + path], path + ': canonical');
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    assert.equal(schemas.length, 2, path + ': initial HTML schema');
    if (entry.server) { assert.ok(html.includes('sent to this site'), path + ': visible server upload disclosure'); assert.ok(!html.includes('This tool does not send your input or selected files to a conversion API.'), path + ': no false browser-only claim'); }
    if (entry.modified) assert.ok(schemas.some(s=>s['@graph']?.some(item=>item['@type']==='WebApplication' && item.dateModified===entry.modified)),path+': real modification date');
    assert.ok(schemas.some(s => s['@graph']?.some(item => item['@type'] === (kind === 'tools' ? 'WebApplication' : 'BlogPosting'))));
    assert.ok(html.includes(kind === 'tools' ? 'How to use ' : 'Worked example'), path + ': server rendered content');
    if (kind === 'blog') for (let i = 0; i < 3; i++) assert.ok(html.includes(`id="section-${i}"`));
  }
}
for (const kind of ['tools', 'blog']) {
  for (const filename of fs.readdirSync(`.next/server/app/${kind}`).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(`.next/server/app/${kind}/${filename}`, 'utf8');
    assert.ok(html.includes(`rel="canonical" href="https://converterdevtools.com/${kind}/${filename.slice(0, -5)}"`), filename);
  }
}
const sitemap = fs.readFileSync('.next/server/app/sitemap.xml.body', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(urls.length, new Set(urls).size);
assert.ok(!urls.some(url => url.includes('/free/')));
const links = html => [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
const htmlFor = path => fs.readFileSync('.next/server/app' + (path === '/' ? '/index' : path) + '.html', 'utf8');
const homepage = htmlFor('/');
const categories = links(homepage).filter(path => path.startsWith('/tools/category/'));
assert.equal(new Set(categories).size, 11);
const categoryLinks = new Set(categories.flatMap(path => links(htmlFor(path))));
const directory = htmlFor('/tools');
assert.ok(directory.includes('id="tool-search"'));
const directoryLinks = new Set(links(directory));
const discovered = new Set();
const listed = new Set(urls);
for (const url of urls) {
  const path = new URL(url).pathname;
  const html = htmlFor(path);
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, path);
  for (const href of links(html)) {
    if (!href.startsWith('/')) continue;
    const target = new URL(href, url);
    target.search = '';
    target.hash = '';
    assert.ok(listed.has(target.href), path + ' links to ' + href);
    discovered.add(target.href);
  }
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, url, path);
  assert.ok(!html.includes('content="noindex'), path);
  if (/^\/tools\/[^/]+$/.test(path)) {
    assert.ok(categoryLinks.has(path), 'Missing category link ' + path);
    assert.ok(directoryLinks.has(path), 'Missing directory link ' + path);
  }
}
for (const url of urls) assert.ok(discovered.has(url), 'No internal links to ' + url);
assert.equal((homepage.match(/<h1(?:\s|>)/g) ?? []).length, 1);
assert.ok(!fs.readFileSync('.next/server/app/robots.txt.body','utf8').includes('Disallow: /_next'));
console.log('Rendered SEO passed for ' + urls.length + ' canonical pages and all tool categories.');

// Guard the initial download separately from optional editor dependencies.
const bytes = html => Buffer.byteLength(html);
assert.ok(bytes(homepage) < 120_000, 'Homepage should link to the directory without embedding the full registry');
const blog = htmlFor('/blog');
assert.ok(bytes(blog) < 350_000 && (blog.match(/<img /g) ?? []).length === 1, 'Keep the journal index lightweight');
for (const slug of ['email-writer', 'word-to-pdf', 'weather-forecast', 'pdf-merger', 'image-resizer']) {
  const html = htmlFor('/tools/' + slug);
  const scripts = [...html.matchAll(/<script [^>]*src="\/_next\/(static\/chunks\/[^"]+\.js)"/g)]
    .map(match => match[1]).filter(file => !file.includes('polyfills-'));
  assert.ok(scripts.length > 0, 'No initial JavaScript found for ' + slug);
  const total = scripts.reduce((size, file) => size + fs.statSync('.next/' + decodeURIComponent(file)).size, 0);
  assert.ok(total < 850_000, slug + ' loads ' + total + ' bytes of initial JavaScript');
}
console.log('Homepage, journal and representative tool download checks passed.');

const origin = 'https://converterdevtools.com';
for (const path of ['robots.txt', 'sitemap.xml', 'image-sitemap.xml']) {
  const content = fs.readFileSync('.next/server/app/' + path + '.body', 'utf8');
  assert.ok(content.includes(origin + '/'), path + ' must use the primary domain');
  assert.ok(!content.includes('https://utilixio.com'), path + ' references a redirecting host');
}
assert.ok(urls.every(url => new URL(url).origin === origin));
console.log('Primary domain verified in robots.txt and both sitemaps.');

const searchIndex = JSON.parse(fs.readFileSync('.next/server/app/tool-index.json.body', 'utf8'));
const toolsInSitemap = urls.map(url => new URL(url).pathname).filter(path => /^\/tools\/[^/]+$/.test(path));
assert.deepEqual(searchIndex.map(item => '/tools/' + item.slug).sort(), toolsInSitemap.sort(), 'Search suggestions must cover the full tool catalog');
assert.ok(searchIndex.every(item => item.title && /^[a-z0-9-]+$/.test(item.slug)));
assert.ok(homepage.includes('id="home-search"'));
assert.ok(homepage.includes('href="/icon.svg"'));
assert.ok(homepage.includes('aria-label="converterdevtools"'));
assert.ok(!homepage.toLowerCase().includes('utilixio'));
console.log('Brand and search index verified for ' + searchIndex.length + ' tools.');
