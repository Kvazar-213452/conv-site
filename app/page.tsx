export const dynamic = "force-static";

import Home from "./Home";
import { pageMetadata } from "@/component/ContentSeo";
import { toolCatalog } from "@/lib/tool-catalog";
export const metadata = pageMetadata(
  `Free PDF, Image and Data Tools & Calculators | converterdevtools`,
  `${toolCatalog.length} free tools to merge PDFs, convert HEIC to JPG, resize images, format JSON and calculate costs. Find a tool by task or file type. No account needed.`,
  "/"
);
export default function HomePage() { return <Home />; }
