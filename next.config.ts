import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // These help reduce memory; the build runner also bounds the Node heap.
    webpackMemoryOptimizations: true,
    webpackBuildWorker: true,
    parallelServerCompiles: false,
    parallelServerBuildTraces: false,
    cpus: 2,
  },
  webpack(config, { dev }) {
    if (!dev) {
      // Avoid restoring/retaining the large filesystem cache on Vercel.
      // cpus controls Next workers, not Webpack's module parallelism.
      config.cache = false;
      config.parallelism = 4;
    }
    return config;
  },
  // One canonical URL per page: no trailing slash, no www.
  // Keeps every link in sitemap.xml identical to what Google crawls,
  // which avoids "Page with redirect" and "Duplicate without canonical"
  // in Search Console coverage reports.
  trailingSlash: false,
  serverExternalPackages: ['exceljs','pdf-lib','@pdf-lib/fontkit','mammoth','sanitize-html','html-to-text','sharp','json5','smol-toml','iconv-lite','docx','yauzl','pdfjs-dist','@napi-rs/canvas','markdown-it','htmlparser2','csv-parse','jszip','ajv','ajv-formats','@msgpack/msgpack','@xmldom/xmldom','xpath','jmespath','jsonc-parser','specificity','css-tree','turndown','turndown-plugin-gfm','heic-decode','libheif-js','tesseract.js','tesseract.js-core','@tesseract.js-data/eng','pptxgenjs'],
  outputFileTracingIncludes: { '/api/convert/*': ['./server/conversion-worker.mjs', './server/conversions.mjs', './server/extended-conversions.mjs', './server/protocol-conversions.mjs', './server/popular-conversions.mjs', './server/file-conversions.mjs', './server/file-conversions-more.mjs', './lib/file-conversion-slugs.mjs', './server/assets/example.heic', './node_modules/tesseract.js/src/**/*', './node_modules/tesseract.js-core/*.js', './node_modules/tesseract.js-core/*.wasm', './node_modules/@tesseract.js-data/eng/4.0.0/eng.traineddata.gz', './node_modules/libheif-js/**/*', './public/fonts/NotoSans-Regular.ttf', './node_modules/pdfjs-dist/legacy/build/*.mjs', './node_modules/pdfjs-dist/standard_fonts/**/*', './node_modules/pdfjs-dist/cmaps/**/*', './node_modules/pdfjs-dist/wasm/**/*'] },

  async headers() {
    return ['/images/blog/:file*', '/fonts/:file*'].map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
    }));
  },

  async redirects() {
    return [
      // Preserve the path and query when either alias reaches this project.
      ...["utilixio.com", "www.utilixio.com", "www.converterdevtools.com"].map(host => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
        destination: "https://converterdevtools.com/:path*",
        permanent: true,
      })),

      // ── Legacy URLs that still carry inbound links ───────────────
      // Redirect to the real pages so they stop returning 404 in GSC.
      { source: "/tools/json-to-prisma",            destination: "/tools/json-to-prisma-schema", permanent: true },
      { source: "/tools/json-to-postgresql-insert", destination: "/tools/json-to-postgresql",    permanent: true },
      { source: "/tools/url-encode-or-decode",      destination: "/tools/url-encode",            permanent: true },
    ];
  },
};

export default nextConfig;
