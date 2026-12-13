export const dynamic = "force-static";

import type { Metadata } from "next";

import BlogIndex from "./BlogIndex";
import {blogPosts} from "@/lib/blog-catalog";
import { MAIN_DOMEN, NAME_MAKE } from "@/lib/config";

const PAGE_URL = `${MAIN_DOMEN}blog`;

export const metadata: Metadata = {
  title: "Guides for PDF, Image Conversion, Calculators and Code",
  description: "Find worked examples for merging PDFs, resizing images, checking calculations, formatting JSON and more. Each guide links to a free online tool.",
  authors: [{ name: NAME_MAKE }],
  alternates: { canonical: "/blog" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "converterdevtools Guides for Files, Calculators and Code",
    description: "Hands-on guides, format comparisons, and practical references for developers.",
    url: PAGE_URL,
    type: "website",
    images: [{ url: `${MAIN_DOMEN}images/blog/blog-cover.webp`, width: 1200, height: 750, alt: "A developer's laptop and notebook on a sunlit desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "converterdevtools Guides for Files, Calculators and Code",
    description: "Practical guides for everyday tasks.",
    images: ["/images/blog/blog-cover.webp"],
  },
};

const JSONLD = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "converterdevtools Guides",
  url: PAGE_URL,
  description: "Guides, format comparisons, and cheatsheets for everyday tasks.",
  publisher: { "@type": "Organization", name: NAME_MAKE, url: MAIN_DOMEN },
};

export default function BlogIndexPage() {
  return (
    <>
      <script
        id="blog-index-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSONLD) }}
      />
      <BlogIndex posts={blogPosts} />
    </>
  );
}
