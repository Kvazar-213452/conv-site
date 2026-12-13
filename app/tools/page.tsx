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
      <header className="library-title">
        <h1>All <span>tools</span></h1>
        <p>Browse {toolCatalog.length} free tools by task, file type or category.</p>
      </header>
      <ToolDirectory tools={toolCatalog} />
    </div>
  );
}
