import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';

const origin = 'https://converterdevtools.com';
const primary = new URL(origin).hostname;
const aliases = ['utilixio.com', 'www.utilixio.com', 'www.converterdevtools.com'];
const local = process.argv.includes('--local');
const live = process.argv.includes('--live');
assert.ok(!(local && live), 'Choose one HTTP target');
const read = path => readFileSync('.next/server/app/' + path, 'utf8');
const locations = xml => new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const expected = locations(read('sitemap.xml.body'));
const snapshot = readFileSync(new URL('./fixtures/domains-2026-12-13.tsv', import.meta.url), 'utf8')
  .trim().split('\n').slice(1).map(row => row.split('\t'));
assert.equal(new Set(snapshot.map(([path]) => path)).size, 1049);
assert.equal(snapshot.filter(([, current]) => current === '1').length, 54);

let redirects = 0;
for (const [path, current] of snapshot) {
  if (current === '1') assert.ok(expected.has(origin + path), 'Existing primary URL missing ' + path);
  if (expected.has(origin + path)) continue;
  const meta = JSON.parse(read(path.slice(1) + '.meta'));
  assert.equal(meta.status, 308, path);
  const target = new URL(meta.headers.location, origin);
  assert.equal(target.href, origin + path.replace(/^\/free\//, '/tools/'), path);
  assert.ok(expected.has(target.href), target.href);
  redirects++;
}
console.log(`All 54 existing primary URLs retained. Utilixio paths retained: ${snapshot.length - redirects}, permanently redirected: ${redirects}.`);
for (const path of ['feed.xml', 'sitemap.xml', 'image-sitemap.xml', 'robots.txt']) {
  const body = read(path + '.body');
  assert.ok(body.includes(origin + '/') && !body.includes('utilixio.com'), path);
}
if (!live && !local) process.exit(0);

// Send a real Host header locally. Never follow a redirect to an unchecked destination.
function request(host, path) {
  return new Promise((resolve, reject) => {
    const transport = local ? http : https;
    const url = local ? 'http://127.0.0.1:3100' : 'https://' + host;
    const req = transport.get(url + path, { headers: { Host: host } }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('error', reject);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('Timeout')));
  });
}

let failures = 0;
async function check(host, path, verify) {
  try {
    const response = await request(host, path);
    verify(response);
  } catch (error) {
    failures++;
    console.error(host + path, error.message.split('\n')[0]);
  }
}
const samples = ['/', '/tools/json-formatter?source=migration', '/tools/pdf-merger', '/blog/how-to-merge-pdf-files-online'];
for (const host of aliases) {
  for (const path of samples) {
    await check(host, path, ({ status, headers }) => {
      assert.ok([301, 308].includes(status), 'Expected permanent redirect, got ' + status);
      assert.equal(new URL(headers.location, 'https://' + host).href, origin + path, 'Wrong redirect destination');
    });
  }
}
for (const path of [...samples, '/tools', '/tools/heic-to-jpg', '/tools/category/files', '/tools/word-to-pdf',
  '/robots.txt', '/feed.xml', '/sitemap.xml', '/image-sitemap.xml']) {
  await check(primary, path, ({ status, headers, body }) => {
    assert.equal(status, 200, 'Expected 200, got ' + status);
    if (path === '/sitemap.xml') {
      const actual = locations(body);
      const missing = [...expected].filter(url => !actual.has(url));
      assert.deepEqual(actual, expected, `Published ${actual.size}, expected ${expected.size}, missing ${missing.length}`);
    }
    if (path.endsWith('.xml') || path === '/robots.txt') {
      assert.ok(body.includes(origin + '/') && !body.includes('utilixio.com'), 'Incorrect domain');
      if (path === '/robots.txt') {
        assert.ok(body.includes(origin + '/sitemap.xml'), 'Missing sitemap');
        assert.doesNotMatch(body, /^Disallow:\s*\/(?:_next\/?)?\s*$/im, 'Crawling blocked');
      }
      return;
    }
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical && new URL(canonical).href === origin + path.split('?')[0], 'Incorrect canonical');
    assert.doesNotMatch(headers['x-robots-tag'] ?? '', /noindex/i);
    assert.doesNotMatch(body, /<meta name="(?:robots|googlebot)" content="[^"]*noindex/i);
  });
}
await check(primary, '/free/pdf-merger', ({status, headers}) => {
  assert.equal(status, 308, 'Expected 308, got ' + status);
  assert.equal(new URL(headers.location, origin).href, origin + '/tools/pdf-merger');
});
console.log(`${local ? 'Local' : 'Public'} HTTP checks failed: ${failures} of 25.`);
if (failures) process.exitCode = 1;
