# Vercel deployment

This checkout targets the ordinary **Next.js preset**, without Container runtime, Large Functions beta, system packages, a persistent disk, database credentials or conversion API keys.

## Project settings

- Framework: **Next.js** (`vercel.json` explicitly selects it).
- Root directory: this repository root.
- Node.js: **24.x**, also pinned in `package.json`.
- Install: the standard `npm ci` / lockfile installation.
- Build: **`npm run build`**, which uses `scripts/build.mjs` to run `next build --webpack` and the deployment artifact checks.
- Output directory: leave the Next.js default.
- API runtime: Node.js; conversion route has `maxDuration = 60` seconds.
- No additional environment variables are needed for the retained conversion tools.

If the dashboard contains old custom Install/Build/Output settings, align them with these settings. This revision does not use a Dockerfile or Python requirements. No deployment or Vercel account setting was changed by the local implementation.

## Production build memory (November 2026)

The build runner caps Node old-space heap at **3072 MiB per process**, inherited by Next build workers. This is a heap limit, not a limit on total container RAM. It leaves space for native buffers, other processes, and filesystem caches within the 8 GB build machine. Runtime conversion functions do not inherit this build-only environment change.

Production Webpack compilation disables its cache and uses **module parallelism 4**. Restored Webpack caches are therefore ignored. Development caching remains enabled. Next's build worker is explicitly enabled because a custom Webpack callback otherwise opts out of it; server compilation/tracing stays sequential and static generation uses two workers. Builds may take longer in exchange for lower memory pressure.

The deployment log must include `Production build: 3072 MiB Node heap per process; Webpack cache disabled; module parallelism 4.` If it still shows `next build --webpack && node scripts/check-vercel.mjs` as the npm script, Vercel is building the old revision.

Local constrained verification: Node **24.22.2**, two CPU cores, swap disabled. The updated build completed with both **8 GiB** and **4 GiB** Docker memory limits, while retaining an existing `.next` cache on disk. The 4 GiB run peaked at **3,973,828,608 bytes (3.70 GiB)** in `memory.peak`, with `oom=0` and `oom_kill=0`. TypeScript, all 1,057 prerendered pages and the artifact checks (134 server tools, 143.56 MiB traced dependencies) passed. All 40 added tool pages retain their prerender entries, canonical URLs and sitemap entries. Cgroup peaks include filesystem cache as well as process memory.

The previous revision also passed a clean-cache local 8 GiB run; the exact hosted OOM was not reproduced. These checks demonstrate bounded local builds, not a successful Vercel deployment. Confirm the next hosted build after pushing this revision.

Reference: [Next.js build memory guidance](https://nextjs.org/docs/app/guides/memory-usage). The older tool counts and verification reports below describe earlier revisions.

## What remains

328 tools: 261 browser tools and 67 server conversions. All 52 articles remain. Sitemap contains 385 URLs. The countdown/stopwatch remains. The latest 40 tools use browser processing apart from currency rates fetched directly by the browser from Frankfurter; no new server functions or secrets are required.

Removed 19 tools that introduced system-engine/AI dependencies: Word/PowerPoint/ODT to PDF, background remover, MP4 to MP3, video compressor/GIF/trimmer/resizer/WebM, audio converter/trimmer/merger/speed changer, mute video, video frame extractor, PDF password protection/unlock/compare. Removed URLs return normal 404 responses and are absent from the catalog, related links and sitemap. No unrelated SEO redirects were added.

Optional SQLite accounts, login/register/profile pages and header account controls were removed. All tools work without an account. Existing local account databases are not migrated or published.

## File limits

- At most 8 input files, **4 MiB combined**.
- Entire multipart request: **4 MiB + 64 KiB**, including text and options.
- Office documents retain the stricter **2 MiB** compressed limit.
- Text retains its own 2 MiB character-count bound; serialized UTF-8 request bytes must also fit the request limit.
- Output, including examples: **4 MiB** maximum. Expansion beyond the limit returns a small JSON error, not an oversized download.
- Browser tools retain their own local limits because they do not upload conversion input.

These buffered request/response limits leave headroom beneath Vercel's documented 4.5 MB payload ceiling. They do not provide large-file processing; that would require direct object-storage upload/download and a different job flow.

## Deployment checks

```sh
npm ci
npm run build
npm run check:vercel
npm run check:vercel-runtime
```

`check:vercel` inspects the actual Next.js trace and built route manifest. It rejects missing runtime assets, removed system engines, SQLite account routes and a dependency footprint above 240 MiB. The measured local trace is about **143.24 MiB**, down from 441.20 MiB. This is not a measurement of a remote Vercel artifact; Vercel packaging and platform optional dependencies may differ.

`check:vercel-runtime` copies only traced files to an isolated temporary directory, marks its files and directories read-only, then runs Excel, PDF rendering, HEIC, English OCR and embedded-font PDF conversions without resolving packages from the original checkout. This checks deployment assets that a normal local test can accidentally obtain from untraced files. The temporary test directory is removed afterward.

For the running production server:

```sh
npm run start -- --hostname 127.0.0.1 --port 3100
```

In another terminal:

```sh
npm run check:server-http
```

The HTTP suite covers all 67 server tools, malformed requests, cancellation/concurrency recovery, input/output limits, removed URLs and sitemap. The concurrency bound is per instance, not a global distributed queue.

## Completed local verification

- Production build and artifact checks passed on Node.js 24.
- 129 HTTP/deployment checks passed across all 67 server converters against a Node.js 24 server whose application directory was mounted read-only. This includes oversized uploads, expanded output errors, removed URLs and sitemap.
- The isolated read-only trace test passed on Node.js 24 for Excel, PDF rendering, HEIC, OCR and font assets.
- 180 growth checks, 74 base server-conversion checks and 47 popular-tool checks passed.
- Historical checks covered all 206 growth-tool interfaces, timer controls, mobile layouts and homepage search/category/recent filters. They predate the latest 40 tools and do not validate them.
- Historical journal and rendered SEO checks confirmed 345 sitemap URLs and all 288 tool links in initial homepage HTML. They predate the latest 40 tools and do not validate the current 385-URL sitemap.
- `npm audit --omit=dev` reported zero vulnerabilities. Local full audit still reports the previously existing moderate development-dependency findings.

These tests used local Linux/Docker environments, not the Vercel hosted runtime.

## Remaining verification on Vercel

A real Vercel preview has not been created by this change. After deploying, check build/function logs and test `/api/convert/heic-to-jpg?example=1`, OCR, PDF rendering, and `/sitemap.xml`. Test conversions through the page controls as well as example downloads: native Sharp/canvas binaries must match Vercel's runtime, and CPU/cold-start behavior can differ from local tests. The same 25-second worker deadline applies to each conversion. Passing local and isolated Node 24 checks does not substitute for this hosted smoke test.

Official references: [Functions limits](https://vercel.com/docs/functions/limitations), [Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [Next.js file tracing](https://nextjs.org/docs/app/api-reference/config/next-config-js/output), [SQLite storage limitations](https://vercel.com/kb/guide/is-sqlite-supported-in-vercel).
