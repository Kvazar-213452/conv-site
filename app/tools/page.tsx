import Link from 'next/link';
import ToolDirectory from '@/component/ToolDirectory';
import { pageMetadata } from '@/component/ContentSeo';
import { toolCatalog } from '@/lib/tool-catalog';
import '@/style/main.css';
import '@/style/catalog.css';

export const dynamic = 'force-static';

export const metadata = pageMetadata(
  `All ${toolCatalog.length} Free Online Tools`,
  'Search free online PDF converters, image tools, calculators, SEO utilities, text helpers and more. Find the right tool by name, task or category. No sign-up required.',
  '/tools'
);

export default function ToolsPage() {
  return (
    <div className="catalog-home">
      <section className="category-hero" aria-labelledby="tools-heading">
        <nav className="category-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span><span>Tools</span>
        </nav>
        <div className="category-heading">
          <span className="directory-kicker">UTILIXIO TOOL LIBRARY</span>
          <h1 id="tools-heading">Find the right tool for the task</h1>
          <p>Search {toolCatalog.length} free tools by name, file type or task. Convert files, calculate costs, edit text and more.</p>
        </div>
      </section>
      <ToolDirectory tools={toolCatalog} />
    </div>
  );
}
