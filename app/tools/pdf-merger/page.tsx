import PdfMerger from "./PdfMerger";
import { growthTools } from "@/lib/growth-tools";
import { pageMetadata, PageSchema } from "@/component/ContentSeo";
import { GrowthGuide } from "@/component/GrowthGuide";
const tool = growthTools.find(t => t.slug === "pdf-merger")!;
export const dynamic = "force-static";
export const metadata = pageMetadata("Merge PDF Files Online – Reorder and Combine PDFs", "Combine 2 to 8 PDF files in the order you choose. Upload up to 4 MiB and 200 pages total. Keep selectable text and download one PDF without signing up.", "/tools/" + tool.slug);
export default function Page() { return <><PageSchema title={tool.title} description={tool.description} path={"/tools/" + tool.slug} kind="tool" date={tool.modified} faq={tool.faq} /><PdfMerger /><GrowthGuide tool={tool} /></>; }
