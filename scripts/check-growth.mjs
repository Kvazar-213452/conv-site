import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { spawnSync } from 'node:child_process';
import { readRegistry } from './content-registry.mjs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
// Compile the local TypeScript dependency tree in Node, including the app's @/ alias.
const cache = new Map();
function load(filename) {
  const resolved = path.resolve(filename);
  if (cache.has(resolved)) return cache.get(resolved);
  const code = ts.transpile(fs.readFileSync(resolved, 'utf8'), {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  });
  const exports = {};
  cache.set(resolved, exports);
  const localRequire = id => {
    if (id.startsWith('@/')) return load(id.slice(2) + '.ts');
    if (id.startsWith('.')) return load(path.resolve(path.dirname(resolved), id + '.ts'));
    return createRequire(resolved)(id);
  };
  vm.runInThisContext('(function(exports, require) {\n'+code+'\n})', { filename: resolved })(exports,localRequire);
  return exports;
}
const transforms = load('lib/growth-transforms.ts');
const files = load('lib/growth-files.ts');
const tools = readRegistry('lib/growth-tools.ts');
const defaults = slug => Object.fromEntries(tools.find(t => t.slug === slug).fields.map(f => [f.key, f.default]));
const run = (slug, text, options = {}, second = '') => transforms.calculateGrowth(slug, text, { ...defaults(slug), ...options }, second);
let checks = 0;
function test(name, fn) { if (process.env.DEBUG_GROWTH) console.log(name); try { fn(); checks++; } catch (e) { e.message = name + ': ' + e.message; throw e; } }
const { searchTerms, matchScore } = load('lib/tool-search.ts');
for (const [query, expected] of [
  ['об’єднати пдф','pdf-merger'],['стиснути фото','image-compressor'],
  ['convert word to PDF','word-to-pdf'],['convert PDF to word','pdf-to-word'],
]) {
  test('Search for '+query, () => {
    const terms=searchTerms(query);
    const matches=tools.map(tool=>({tool,score:matchScore(tool,terms)}))
      .filter(item=>item.score>=0).sort((a,b)=>a.score-b.score||a.tool.title.length-b.tool.title.length);
    assert.equal(matches[0]?.tool.slug,expected);
  });
}
// Browser APIs and dedicated workbenches have separate entry points from calculateGrowth.
const browserTools = new Set([
  'html-table-to-csv','html-link-extractor','subtitles-to-text','css-selector-tester','xpath-tester',
  'html-heading-extractor','html-image-alt-checker','html-form-inspector','xml-to-csv','xml-to-html-table',
  'html-table-to-json','rss-to-csv','opml-to-csv','canonical-url-checker','mobile-friendly-tester',
  'xml-sitemap-validator','heading-structure-analyzer','countdown-timer',
  'wifi-qr-generator','currency-converter','youtube-thumbnail-finder','api-response-time-tester',
  'pdf-password-protector','pdf-unlock','gif-to-mp4','website-speed-test','domain-age-checker',
  'ssl-certificate-checker','email-deliverability-checker','text-to-speech','meme-generator',
  'signature-generator','html-to-pdf','youtube-thumbnail-maker','invoice-template','receipt-maker',
]);
for (const tool of tools) {
  if (!['text','design'].includes(tool.kind) || tool.server || tool.api || tool.ai || browserTools.has(tool.slug)) continue;
  const options = {};
  for (const field of tool.fields) {
    if (field.type==='date' && !field.default && field.key!=='asOf')
      options[field.key]=new Date(Date.now()-28*86400000).toISOString().slice(0,10);
  }
  test(tool.slug+' example', () => assert.equal(typeof run(tool.slug, tool.example, options, tool.exampleB).text,'string'));
}
test('Preserve image proportions by height',()=>assert.match(run('image-aspect-ratio-resizer','',{axis:'Height',target:'900'}).text,/1600 × 900/));
test('Code 39 uses a start and end symbol',()=>assert.equal(run('barcode-generator','A').text.match(/<rect x=/g).length,15));
test('Subscriptions accept whitespace and mixed billing cycles',()=>assert.match(run('subscription-cost-tracker','A, 15, monthly\nB, 120, yearly').text,/25\.00/));
test('Reject invalid octal permissions',()=>assert.throws(()=>run('chmod-calculator','999')));
test('CSV quoted delimiters and multiline values', () => assert.deepEqual(transforms.parseDelimited('a,b\r\n"x,y","one\ntwo"\r\n'), [['a','b'],['x,y','one\ntwo']]));
for (const csv of ['a,b\n"unterminated', 'a,b\n"ok"x,y']) test('CSV invalid quoting', () => assert.throws(() => run('csv-to-sql', csv)));
test('CSV row mismatch', () => assert.throws(() => run('csv-to-sql', 'a,b\n1')));
test('CSV duplicate headers', () => assert.throws(() => run('csv-to-sql', 'a,a\n1,2')));
test('CSV empty data', () => assert.throws(() => run('csv-to-sql', 'a,b\n')));
test('Postgres backslashes and quotes', () => assert.equal(run('csv-to-sql', "name\nO'Brien\\dir").text, 'INSERT INTO "records" ("name") VALUES (E\'O\'\'Brien\\\\dir\');'));
test('MySQL UTF8 mode-independent literal', () => assert.match(run('csv-to-sql', 'name\nAda', { dialect: 'mysql' }).text, /CONVERT\(X'416461' USING utf8mb4\)/));
const sqliteSql = run('csv-to-sql', 'name,code\n"O\'Brien",00123\n"line\none","x""y"', { dialect: 'sqlite' }).text;
const models = [
  '[{"id":1,"user":{"first-name":"Ada"},"tags":["x",2],"active":true},{"id":2,"user":null}]',
  '{"class":1,"first-name":"a","first_name":"b","123":"c","__init__":"d","\\n":"e"}',
  '{"mixed":[[{"v":1}],[{"v":1.5,"x":null}]],"empty":[]}', '{}',
].map(text => { if (process.env.DEBUG_GROWTH) console.log('Compile model', text); return transforms.pythonDataclasses(text); });
const py = spawnSync('python3', ['-c', `import sys,json,ast,sqlite3\nd=json.load(sys.stdin)\nfor code in d['models']:\n ast.parse(code)\n ns={'__name__':'__main__'}\n exec(compile(code,'<generated>','exec'),ns)\n assert 'Root' in ns\ncon=sqlite3.connect(':memory:')\ncon.execute('CREATE TABLE records (name TEXT, code TEXT)')\ncon.executescript(d['sql'])\nassert con.execute('SELECT * FROM records').fetchall()==[("O'Brien",'00123'),('line\\none','x"y')]\nprint('Python models compiled and SQLite import preserved exact strings.')`], { input: JSON.stringify({ models, sql: sqliteSql }), encoding: 'utf8', timeout: 15000 });
assert.equal(py.status, 0, py.stderr || String(py.error)); checks += 5; console.log(py.stdout.trim());
test('Empty Python root array rejected', () => assert.throws(() => run('json-to-python-dataclass', '[]')));
test('Nested optional Python fields', () => assert.match(models[0], /user: RootUser \| None = None/));
test('Query encoding repeated values', () => assert.equal(run('json-to-query-string', '{"tag":["a+b","c d"],"empty":null,"skip":[]}').text, 'tag=a%2Bb&tag=c+d&empty='));
test('Query decode types and unsafe keys', () => assert.deepEqual(JSON.parse(run('json-to-query-string', '?tag=a%2Bb&tag=c+d&__proto__=safe', { direction:'decode' }).text), JSON.parse('{"tag":["a+b","c d"],"__proto__":"safe"}')));
for (const q of ['a=%zz','a=%ff','https://example.com?q=x']) test('Invalid query input', () => assert.throws(() => run('json-to-query-string', q, { direction:'decode' })));
test('Nested query object rejected', () => assert.throws(() => run('json-to-query-string', '{"a":{"b":1}}')));
test('List compare normalized set results', () => { const r = JSON.parse(run('list-compare', ' Ada \nGrace\nAda\n', { ignoreCase:'true' }, 'ada\nLINUS').text); assert.deepEqual(r.inBoth,['Ada']); assert.deepEqual(r.onlyInB,['LINUS']); assert.deepEqual(r.duplicatesInA,[{value:'Ada',count:2}]); });
test('Case-sensitive list comparison', () => assert.deepEqual(JSON.parse(run('list-compare','A',{},'a').text).inBoth,[]));
test('URL punctuation and balanced parentheses', () => assert.deepEqual(transforms.extractUrls('See (https://example.com/a_(b)). https://example.org?q=1, https://example.com/a_(b)',true), ['https://example.com/a_(b)','https://example.org?q=1']));
test('Email forms and exact duplicates', () => assert.deepEqual(transforms.extractEmails('a+b@example.com a+b@example.com bad..dots@example.com x@-bad.com A@example.org',true), ['a+b@example.com','A@example.org']));
test('Whitespace preserves zero-width space', () => assert.equal(run('whitespace-remover',' a\t b\n\u200b ',{mode:'all'}).text,'ab\u200b'));
test('NATO official spellings', () => assert.equal(run('nato-phonetic-alphabet','Aj 9').text,'Alfa Juliett / Nine'));
test('Repeated headers retained', () => { const r=JSON.parse(run('http-headers-to-json','HTTP/1.1 200 OK\nSet-Cookie: a=x\nSet-Cookie: b=y\nX-URL: https://example.com\n\nbody').text); assert.deepEqual(r.headers['set-cookie'],['a=x','b=y']); assert.equal(r.headers['x-url'][0],'https://example.com'); });
for (const h of [' Bad: folded', 'Bad Name: x', 'X: a\u0000b', 'HTTP/1.1 200 OK']) test('Invalid header syntax', () => assert.throws(() => run('http-headers-to-json',h)));
test('Header prototype keys safe', () => assert.deepEqual(JSON.parse(run('http-headers-to-json','__proto__: safe').text).headers['__proto__'],['safe']));
test('Duration exact breakdown', () => assert.match(run('time-duration-converter','90061.125').text,/1d 1h 1m 1s 125ms/));
test('Negative duration rejected', () => assert.throws(() => run('time-duration-converter','-1')));
test('Huge duration rejected', () => assert.throws(() => run('time-duration-converter','1e100')));
test('Percentage of', () => assert.match(run('percentage-calculator','').text,/Value: 30/));
test('Percentage change', () => assert.match(run('percentage-calculator','',{mode:'change',a:'100',b:'125'}).text,/25%/));
test('Negative percentage baseline', () => assert.match(run('percentage-calculator','',{mode:'change',a:'-100',b:'-50'}).text,/50%/));
test('Zero percentage baseline', () => assert.throws(() => run('percentage-calculator','',{mode:'ratio',b:'0'})));
test('CSS gradient direction', () => assert.match(run('css-gradient-generator','').preview.background,/linear-gradient\(135deg/));
test('CSS invalid stop ordering', () => assert.throws(() => run('css-gradient-generator','',{stop1:'90',stop2:'20'})));
test('CSS negative blur rejected', () => assert.throws(() => run('css-box-shadow-generator','',{blur:'-1'})));
test('CSS alpha and inset', () => assert.match(run('css-box-shadow-generator','',{inset:'true',opacity:'25'}).text,/inset .*rgba\(0, 0, 0, 0.25\)/));
test('CSS elliptical corners', () => assert.equal(run('css-border-radius-generator','').preview.borderRadius,'50% 50% 50% 50% / 50% 50% 50% 50%'));
for (const bytes of [new Uint8Array(),new Uint8Array([0]),new Uint8Array([0,255]),new TextEncoder().encode('Привіт 👋'),new Uint8Array(100_003).map((_,i)=>i%256)]) test('Base64 exact binary roundtrip',()=>assert.deepEqual(files.decodeBase64(files.encodeBase64(bytes)),bytes));
test('Base64 data URL',()=>assert.equal(new TextDecoder().decode(files.decodeBase64('data:text/plain;base64,SGVsbG8=')),'Hello'));
for(const bad of ['Z','Zg=','Zh==','ab-_','data:text/plain,abc']) test('Base64 malformed rejected',()=>assert.throws(()=>files.decodeBase64(bad)));
test('Resize locked ratio',()=>assert.deepEqual(files.resizeDimensions(400,200,100,80,true),{width:100,height:50}));
test('Resize unlocked ratio',()=>assert.deepEqual(files.resizeDimensions(400,200,100,80,false),{width:100,height:80}));
for(const dims of [[1,1,0,10,false],[1,1,8192,8192,false],[1,100,1000,1,true]]) test('Invalid resize dimensions',()=>assert.throws(()=>files.resizeDimensions(...dims)));
const digest = await files.checksumBytes(new TextEncoder().encode('abc').buffer,'BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD');
assert.match(digest,/MATCH \(SHA-256\)/);checks++;
assert.match(await files.checksumBytes(new ArrayBuffer(0),'0'.repeat(64)),/MISMATCH/);checks++;
await assert.rejects(()=>files.checksumBytes(new ArrayBuffer(0),'invalid'));checks++;
console.log(`${checks} growth checks passed, covering generated Python, executable SQLite, binary roundtrips, formulas, parsing and image sizing.`);
test('Rust nested and optional fields', () => {
  const r=transforms.rustStructs('[{"userId":1,"child":{"name":"Ada"}},{"userId":2,"child":null}]');
  assert.match(r, /serde\(rename = "userId"\)/); assert.match(r,/pub child: Option<RootChild>/); assert.match(r,/pub user_id: i64/);
});
test('Rust safe Unicode rename escapes', () => assert.match(transforms.rustStructs('{"line\\n👋":1}'), /\\u\{a\}\\u\{1f44b\}/));
test('Rust heterogeneous array fallback', () => assert.match(transforms.rustStructs('{"items":[1,"x"]}'),/Vec<serde_json::Value>/));
test('Rust keyword and collision handling', () => { const r=transforms.rustStructs('{"type":1,"first-name":true,"first_name":false}');assert.match(r,/pub type_field: i64/);assert.match(r,/pub first_name2: bool/); });
for(const input of ['[]','{"id":9007199254740993}','{"id":1e400}']) test('Rust rejects ambiguous root or unsafe numbers',()=>assert.throws(()=>transforms.rustStructs(input)));
test('Zod optional differs from null',()=>{const z=transforms.zodSchema('[{"a":"x","b":1},{"a":null}]',true);assert.match(z,/"b": z.number\(\).optional\(\)/);assert.match(z,/"a": z.union\(\[z.string\(\), z.null\(\)\]\)/);assert.match(z,/\.strict\(\)/);});
test('Zod empty list remains unknown',()=>assert.match(transforms.zodSchema('[]',false),/z.array\(z.unknown\(\)\)/));
test('Zod preserves special prototype key',()=>assert.match(transforms.zodSchema('{"__proto__":1}',true),/\["__proto__"\]: z.number\(\)/));
test('Fluid clamp endpoints and midpoint',()=>{const css=run('css-clamp-calculator','').text;assert.match(css,/clamp\(1rem, calc\(0.66666667rem \+ 1.66666667vw\), 2rem\)/);assert.match(css,/800px viewport → 24px/);});
test('Fluid clamp negative intercept is valid',()=>assert.match(run('css-clamp-calculator','',{minSize:'16',maxSize:'64',minViewport:'1000',maxViewport:'1200'}).text,/calc\(-14rem \+ 24vw\)/));
test('Fluid clamp invalid width range',()=>assert.throws(()=>run('css-clamp-calculator','',{maxViewport:'320'})));
test('Robots custom policy deduplicates',()=>assert.equal(run('robots-txt-generator','/private/\n/private/',{sitemap:''}).text,'User-agent: *\nDisallow: /private/\n'));
test('Robots allow policy ignores listed paths',()=>assert.equal(run('robots-txt-generator','/private/',{mode:'allow',sitemap:''}).text,'User-agent: *\nDisallow:\n'));
test('Robots block policy explicit',()=>assert.match(run('robots-txt-generator','',{mode:'block'}).text,/Disallow: \/\n/));
for(const options of [{agent:'*\nDisallow: /'},{sitemap:'javascript:alert(1)'},{sitemap:'https://example.com/a#b'}]) test('Robots directive injection rejected',()=>assert.throws(()=>run('robots-txt-generator','/a/',options)));
test('Robots malformed relative path rejected',()=>assert.throws(()=>run('robots-txt-generator','admin')));
test('SQL IN strings preserve zeros and escaping',()=>assert.equal(run('sql-in-clause-generator',"001\nO'Brien\\dir").text,'"customer_id" IN (E\'001\', E\'O\'\'Brien\\\\dir\')'));
test('SQL IN arbitrary integer precision',()=>assert.equal(run('sql-in-clause-generator','000123\n9007199254740993',{mode:'integers'}).text,'"customer_id" IN (123, 9007199254740993)'));
test('SQL IN rejects SQL fragments as integers',()=>assert.throws(()=>run('sql-in-clause-generator','1); DROP TABLE x',{mode:'integers'})));
test('SQL IN empty set predicate',()=>assert.match(run('sql-in-clause-generator','\n ').text,/^FALSE/));
test('SQL IN parameters preserve order',()=>{const r=run('sql-in-clause-generator','001\n002\n001',{mode:'parameters'}).text;assert.match(r,/IN \(\$1, \$2\)/);assert.match(r,/"001",\n  "002"/);});
const require = createRequire(import.meta.url);
const generatedZod = transforms.zodSchema('[{"id":1,"name":"Ada"},{"id":2,"name":null,"active":true}]', true);
const compiled = ts.transpile(generatedZod, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const exported = {};
vm.runInNewContext(compiled, { exports: exported, require }, { timeout: 2000 });
test('Generated Zod validates real records',()=>assert.equal(exported.rootSchema.safeParse([{id:1,name:'Ada'},{id:2,name:null,active:true}]).success,true));
test('Generated Zod rejects invalid runtime types',()=>assert.equal(exported.rootSchema.safeParse([{id:'1',name:'Ada'}]).success,false));
test('Generated Zod rejects unknown keys in strict mode',()=>assert.equal(exported.rootSchema.safeParse([{id:1,name:'Ada',extra:1}]).success,false));
test('Generated Zod still requires a nullable field',()=>assert.equal(exported.rootSchema.safeParse([{id:1}]).success,false));
const rustCode = transforms.rustStructs('{"userId":1,"line\\n👋":"x","type":true,"items":[{"value":2}]}');
const rustCheck = spawnSync('rustfmt',['--emit','stdout','--edition','2021'],{input:rustCode,encoding:'utf8',timeout:15000});
assert.equal(rustCheck.status,0,rustCheck.stderr||String(rustCheck.error)); checks++;
console.log(`${checks} total checks passed, including live Zod parsing and generated Rust syntax.`);
