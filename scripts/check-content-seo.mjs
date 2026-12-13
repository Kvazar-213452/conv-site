import { MORE_FILE_SLUGS } from '../lib/file-conversion-slugs.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => fs.readFileSync(path, 'utf8');
import { readRegistry } from './content-registry.mjs';
const registry = name => readRegistry(`lib/expansion-${name}.ts`);
const growth = readRegistry('lib/growth-tools.ts');
assert.ok(growth.length > 0, 'Growth tool registry must contain tools');
const allTools = [...readRegistry('lib/legacy-tools.ts'), ...readRegistry('lib/expansion-tools.ts'), ...growth];
assert.equal(new Set(allTools.map(t=>t.slug)).size, allTools.length, 'Tool slugs must be unique across every registry');
assert.equal(new Set(allTools.map(t=>t.title)).size, allTools.length, 'Tool titles must be unique across every registry');
const tools = registry('tools'), articles = registry('articles');
assert.equal(tools.length, 10); assert.equal(articles.length, 212);
const sitemap = read('app/sitemap.ts');
const listed = [...allTools.map(tool => '/tools/'+tool.slug), ...articles.map(article => '/blog/'+article.slug)];
assert.equal(new Set(listed).size, listed.length, 'Duplicate sitemap URLs');
const actual = ['tools', 'blog'].flatMap(kind => fs.readdirSync('app/' + kind, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('[') && fs.existsSync(`app/${kind}/${d.name}/page.tsx`)).map(d => `/${kind}/${d.name}`));
actual.push(...MORE_FILE_SLUGS.map(slug => '/tools/'+slug));
for (const route of listed) assert.ok(actual.includes(route), route);
assert.deepEqual(actual.filter(path => path.startsWith('/tools/')).sort(), listed.filter(path => path.startsWith('/tools/')).sort());
for (const [kind, rows] of [['tools', tools], ['blog', articles]]) {
  assert.equal(new Set(rows.map(r => r.title)).size, rows.length, 'Titles must be unique');
  for (const row of rows) {
    const page = read(`app/${kind}/${row.slug}/page.tsx`);
    assert.match(page, /pageMetadata/); assert.match(page, /PageSchema/); assert.match(page, /force-static/);
    if (kind === 'tools') for (const slug of row.articles) assert.ok(articles.some(a => a.slug === slug && a.tool === row.slug));
    else {
      assert.ok(allTools.some(t => t.slug === row.tool));
      assert.equal(row.sections.length, 3);
      assert.ok([row.intro, ...row.sections.map(section => section.body), row.example, row.answer].join(' ').split(/\s+/).length > 150, row.slug + ' needs substantive guidance');
    }
  }
}
for (const tool of growth) {
  assert.ok(tool.steps.length >= 3 && tool.sections.length >= 2);
  assert.ok(tool.sections.reduce((n, section) => n + section.body.split(/\s+/).length, 0) >= 35, tool.slug + ': substantive instructions');
  const page = read(MORE_FILE_SLUGS.includes(tool.slug) ? 'app/tools/[slug]/page.tsx' : `app/tools/${tool.slug}/page.tsx`);
  assert.ok(page.includes('pageMetadata') || page.includes('generatedGrowthMetadata') || page.includes('generateMetadata'), tool.slug + ': SEO metadata');
  assert.ok(page.includes('PageSchema') || page.includes('GeneratedGrowthPage') || page.includes('WebApplication'), tool.slug + ': structured page content');
  assert.ok(page.includes('force-static') || page.includes('generateMetadata') || page.includes('metadata'), tool.slug + ': statically rendered route metadata');
  for (const related of tool.related) { const path = related.startsWith('/') ? related : '/tools/' + related; assert.ok(actual.includes(path), `${tool.slug}: broken related link ${related}`); }
}
assert.equal(new Set([...tools, ...growth].map(t => t.title)).size, tools.length + growth.length);
assert.ok(!sitemap.includes('new Date()'), 'Do not fabricate lastmod dates');
console.log(`SEO checks passed: ${actual.length} content routes, unique sitemap URLs, ${tools.length + growth.length} added tools and ${articles.length} linked articles.`);
