import type { Metadata } from "next";
import { MAIN_DOMEN, NAME_MAKE } from "@/lib/config";
import Header from "@/component/Header";
import HeaderSearch from "@/component/HeaderSearch";
import Footer from "@/component/Footer";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Script from "next/script";

import "@/style/global.css";
import "@/style/tool-polish.css";
import "@/style/ux-polish.css";

export const metadata: Metadata = {
  metadataBase: new URL(MAIN_DOMEN),

  title: {
    default: "Utilixio – Free Online Tools for Everyday Tasks",
    template: "%s | Utilixio",
  },

  description:
    "Free online tools: PDF merge & compress, calculators, SEO helpers, AI writing, image converters, JSON formatters and more. No sign-up, works in your browser.",

  authors: [{ name: NAME_MAKE }],
  creator: NAME_MAKE,

  alternates: {
    types: { 'application/rss+xml': '/feed.xml' },
  },

  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },

  openGraph: {
    title: "Utilixio – Free Online Tools for Everyday Tasks",
    description:
      "Hundreds of free online tools: PDF, calculators, SEO, AI writing, image converters, JSON formatters and more. No sign-up required.",
    url: MAIN_DOMEN,
    siteName: NAME_MAKE,
    type: "website",
    images: [
      {
        url: `${MAIN_DOMEN}og-image.png`,
        width: 1024,
        height: 1024,
        alt: "Utilixio - Free Online Tools",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Utilixio – Free Online Tools for Everyday Tasks",
    description:
      "Hundreds of free online tools: PDF, calculators, SEO, AI writing, image converters, JSON formatters and more. No sign-up required."
  }
};

const themeScript = `(()=>{
  const labels={dark:"Dark",light:"Light",nord:"Nord",rose:"Rose",matrix:"Matrix"};
  const symbols={dark:"◐",light:"☼",nord:"❄",rose:"✿",matrix:"⌘"};
  let current="dark";
  try { const saved=localStorage.getItem("theme"); if(saved&&Object.prototype.hasOwnProperty.call(labels,saved)) current=saved; } catch {}
  document.documentElement.dataset.theme=current;
  document.addEventListener("DOMContentLoaded",()=>{
    const apply=(theme)=>{
      if(!Object.prototype.hasOwnProperty.call(labels,theme)) return;
      current=theme;
      document.documentElement.dataset.theme=theme;
      document.querySelectorAll("[data-theme-current]").forEach(node=>node.textContent=labels[theme]);
      document.querySelectorAll("[data-theme-current-symbol]").forEach(node=>node.textContent=symbols[theme]);
      document.querySelectorAll("[data-theme-option]").forEach(node=>{
        const active=node.dataset.themeOption===theme;
        node.classList.toggle("active",active);
        node.setAttribute("aria-selected",String(active));
        const check=node.querySelector(".theme-option-check");
        if(check) check.textContent=active?"✓":"";
      });
    };
    apply(current);
    document.addEventListener("click",event=>{
      if(!(event.target instanceof Element)) return;
      const option=event.target.closest("[data-theme-option]");
      if(option){
        apply(option.dataset.themeOption);
        try { localStorage.setItem("theme",current); } catch {}
        option.closest("details")?.removeAttribute("open");
        return;
      }
      if(event.target.closest(".mobile-menu a")) document.querySelector(".mobile-nav-details")?.removeAttribute("open");
    });
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape") document.querySelectorAll("details[open]").forEach(node=>node.removeAttribute("open"));
    });
  });
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <meta name="theme-color" content="#0f172a" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {/* Google AdSense */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5292843538766538"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": MAIN_DOMEN + "#organization", name: NAME_MAKE, url: MAIN_DOMEN, logo: MAIN_DOMEN + "icon-512.png" },
            { "@type": "WebSite", "@id": MAIN_DOMEN + "#website", name: NAME_MAKE, url: MAIN_DOMEN, inLanguage: "en", publisher: { "@id": MAIN_DOMEN + "#organization" } }
          ]
        }).replace(/</g, "\\u003c") }} />
        <Header search={<HeaderSearch />} />
        <div className="page-wrapper">
          <main>{children}</main>
        </div>
        <Footer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
