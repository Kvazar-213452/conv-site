import type { GrowthField, GrowthTool } from './growth-tools';

type Entry = [slug: string, category: string, description: string, example?: string, fields?: GrowthField[]];
const numberField = (key: string, label: string, value = '0', min = 0, max = 1e12): GrowthField => ({ key, label, default: value, type: 'number', min, max, step: 'any' });
const textField = (key: string, label: string, value = ''): GrowthField => ({ key, label, default: value, type: 'text' });
const dateField = (key: string, label: string, value = ''): GrowthField => ({ key, label, default: value, type: 'date' });
const selectField = (key: string, label: string, value: string, options: string[]): GrowthField => ({ key, label, default: value, type: 'select', options: options.map(x => ({ value: x, label: x })) });
const entries: Entry[] = [
 ['tip-split-calculator','numbers','Split a restaurant bill, add a tip and assign different amounts or shares to each person.','Bill: 86.40; tip: 18%; people: 3'],
 ['investment-return-calculator','numbers','Estimate investment return after contributions, dividends, inflation and an assumed tax rate.','Initial investment: 10000; annual return: 7%; years: 10'],
 ['rent-vs-buy-calculator','numbers','Compare estimated renting and homeownership costs over a chosen period using your own assumptions.','Compare rent of 1600/month with a 280000 home for 7 years'],
 ['salary-after-tax-calculator','numbers','Estimate take-home salary from gross pay using a country selection and an explicitly simplified tax model.','Gross annual salary: 60000; country: US'],
 ['currency-exchange-fee-calculator','numbers','Compare the amount received after a provider exchange-rate markup and fixed or percentage fees.','Send 500 USD; rate 0.92; percentage fee 2%'],
 ['subscription-cost-tracker','numbers','Total recurring subscriptions by month and year, including weekly, quarterly and annual billing.','Streaming, 15, monthly\nCloud storage, 120, yearly'],
 ['electricity-usage-calculator','numbers','Estimate device electricity use and cost from watts, daily runtime, billing period and tariff.','Device 100 W; 6 hours/day; 30 days; rate 0.25/kWh'],
 ['down-payment-savings-calculator','numbers','Calculate the monthly savings needed to reach a home down-payment goal by a target date.','Target 50000; saved 8000; 4 years'],
 ['water-intake-calculator','numbers','Estimate a daily fluid starting point from body weight and activity; not medical advice.','Weight: 70 kg; activity: moderate'],
 ['macro-nutrient-calculator','numbers','Estimate daily protein, carbohydrate and fat targets from calories and a selected fitness goal.','Calories: 2200; goal: maintain'],
 ['one-rep-max-calculator','numbers','Estimate one-repetition maximum with Epley and Brzycki formulas from a submaximal lift.','Lift 80 kg for 8 reps'],
 ['body-fat-percentage-calculator','numbers','Estimate body-fat percentage with the US Navy tape-measure method and unit selection.','Height, waist, neck; hip measurement when applicable'],
 ['pregnancy-due-date-calculator','numbers','Estimate a pregnancy due date from the last menstrual period or conception date.','First day of last period: 2026-01-01'],
 ['blood-alcohol-calculator','numbers','Illustrative BAC estimate from drink amounts, body weight and elapsed time; never use for driving decisions.','Weight 70 kg; 2 standard drinks; 2 hours'],
 ['pomodoro-timer','numbers','Run configurable focus and break intervals and track completed Pomodoro sessions in this browser.','25 minute focus, 5 minute short break'],
 ['meeting-cost-calculator','numbers','Estimate the labor cost of a meeting from attendee count, hourly rates and meeting duration.','6 attendees; average loaded rate 45/hour; 45 minutes'],
 ['time-zone-meeting-planner','numbers','Compare a proposed meeting time across selected IANA time zones in the browser.','2026-11-15 09:00 | Europe/London, America/New_York'],
 ['countdown-timer','numbers','Create a shareable countdown link to a date and time; the countdown runs in the open browser.','Set the future event date and time in the fields below.'],
 ['age-in-days-calculator','numbers','Calculate elapsed age in days, hours and minutes from a date of birth.',''],
 ['concrete-steps-calculator','numbers','Estimate concrete volume and bag count for stairs using step width, rise, run and number of steps.','8 steps, 1 m wide, 18 cm rise, 28 cm run'],
 ['curtain-fabric-calculator','numbers','Estimate curtain fabric width from window dimensions, heading style, fullness and fabric repeat.','Window 180 cm wide; 2x fullness'],
 ['hvac-btu-calculator','numbers','Estimate a room air-conditioner capacity from floor area and user-entered adjustment factors.','Room 20 m²; ceiling 2.5 m'],
 ['moving-checklist-generator','text','Build a practical moving checklist and timeline from move date, home size and special circumstances.','Move date: 2026-12-01; 2-bedroom home; one pet'],
 ['plant-watering-schedule','text','Draft a plant watering reminder plan from plant type, season, light and pot conditions; check soil before watering.','Pothos, bright indirect light, terracotta pot'],
 ['readability-score-calculator','text','Calculate Flesch Reading Ease, Flesch-Kincaid Grade, Gunning Fog and basic text statistics.','Clear writing helps readers understand unfamiliar ideas. Short sentences make instructions easier to follow.'],
 ['plagiarism-similarity-checker','text','Compare two supplied texts with cosine similarity over word-frequency vectors; this is not a plagiarism detector.','The quick brown fox jumps over the lazy dog.\n---\nA quick fox jumps over a sleepy dog.'],
 ['json-path-tester','code','Test JSONPath expressions against JSON data and inspect matched values.','{"items":[{"name":"Ada"},{"name":"Linus"}]}\n---\n$.items[*].name'],
 ['jwt-expiry-checker','security','Decode JWT claims locally and show the exp time and time remaining without verifying the signature.','eyJhbGciOiJub25lIn0.eyJleHAiOjQxMDI0NDQ4MDB9.x'],
 ['chmod-calculator','code','Convert Linux file permissions between symbolic rwx bits and octal notation.','755'],
 ['docker-compose-validator','code','Parse and structurally check a Docker Compose YAML document with actionable syntax feedback.','services:\n  web:\n    image: nginx'],
 ['api-response-time-tester','web','Measure a URL response in your browser and display elapsed time, status and CORS/network limitations.','https://example.com/api'],
 ['gitignore-generator','code','Generate a .gitignore starter from selected languages, tools and operating systems.','Node.js, macOS, Visual Studio Code'],
 ['iban-validator','numbers','Validate IBAN structure and MOD-97 checksum locally; identify the country code and length.','GB82WEST12345698765432'],
 ['phone-number-formatter','numbers','Format a phone number as international E.164 or national display using a selected country calling code.','US +1, (415) 555-2671'],
 ['aspect-ratio-resizer','files','Calculate proportional image dimensions for common social media, video and print presets.','Original 1920 × 1080; Instagram square'],
 ['color-palette-from-image','files','Extract a compact dominant-color palette from an image locally in your browser.','Upload a JPG, PNG or WebP image'],
 ['favicon-from-image','files','Create common PNG favicon sizes from an uploaded image in your browser.','Upload a square PNG, JPEG or WebP'],
 ['pdf-password-protector','files','Encrypt a PDF with an AES-256 opening password entirely in your browser; files are not uploaded.','Select a PDF and set an opening password'],
 ['image-background-remover','files','Remove an image background using the Leonardo.Ai API and download a transparent PNG; requires a Leonardo API key configured on Vercel.','Upload a portrait or product image'],
 ['ab-test-significance-calculator','numbers','Compare A/B conversion rates with a two-proportion significance test and confidence interval.','A: 120 conversions / 2000; B: 145 / 2100'],
 ['customer-lifetime-value-calculator','numbers','Estimate simple customer lifetime value from average order value, purchase frequency and retention.','Average order 60; 4 purchases/year; 3 years'],
 ['invoice-generator','text','Create a printable, itemized invoice with seller, client, due date, line items and tax.','Invoice number, business and item details'],
 ['qr-code-vcard-generator','text','Generate a QR code that opens a contact card encoded as a vCard.','Ada Lovelace\n+1 555 010 1234\nada@example.com\nExample Studio'],
 ['citation-formatter','text','Format source details in APA 7, MLA 9 or Chicago author-date style; verify citation requirements.','Alex Rivera\nDesigning for Everyone\nNorth Shore Press\n2024\nhttps://example.com/design'],
 ['statistics-hypothesis-test','numbers','Run a two-sided one-sample z test for a proportion and explain the p-value and decision threshold.','Observed 54 of 100; hypothesized rate 0.5'],
 ['sitemap-xml-generator','web','Generate a standards-shaped XML sitemap from a list of absolute page URLs and optional metadata.','https://example.com/ | 2026-11-08 | daily | 1.0\nhttps://example.com/about | 2026-10-20 | monthly | 0.7'],
 ['hreflang-tag-generator','web','Generate reciprocal hreflang link tags from language-region URLs and an optional x-default URL.','en https://example.com/\nes https://example.com/es/'],
 ['canonical-url-checker','web','Extract canonical link elements from pasted HTML and flag missing, duplicate or malformed values.','<html><head><link rel="canonical" href="https://example.com/page"></head><body>Example</body></html>'],
 ['structured-data-generator','web','Create starter JSON-LD for Article, Product, FAQ, HowTo, Recipe, Event or LocalBusiness schemas.','{"name":"Example article","headline":"A clear guide","datePublished":"2026-11-08"}'],
 ['structured-data-validator','web','Parse JSON-LD and report JSON syntax, required-shape and common schema field issues locally.','{"@context":"https://schema.org","@type":"Article","headline":"Example guide"}'],
 ['redirect-chain-mapper','web','Map redirect hops from pasted HTTP headers or a redirect trace; no arbitrary server-side URL fetching.','HTTP/1.1 301 Moved Permanently\nLocation: https://example.com/new/\n\nHTTP/2 200 OK'],
 ['htaccess-redirect-generator','web','Generate Apache .htaccess redirect rules for HTTPS, host canonicalization and path redirects.','Choose HTTPS and www preference'],
 ['robots-txt-tester','web','Check a URL path against pasted robots.txt rules using common longest-match behavior.','User-agent: *\nDisallow: /private/\nAllow: /private/public/'],
 ['page-speed-score-estimator','web','Estimate transfer size and flag large page assets from sizes you provide; this is not a Lighthouse score.','HTML, CSS, JS and image sizes in KB'],
 ['core-web-vitals-checker','web','Interpret LCP, INP, CLS and TTFB values against current field-data thresholds you provide.','LCP 2.1s; INP 120ms; CLS 0.04'],
 ['mobile-friendly-tester','web','Inspect pasted HTML for viewport metadata, fixed-width hints and common mobile layout risks.','<meta name="viewport" content="width=device-width, initial-scale=1"><main>Responsive content</main>'],
 ['xml-sitemap-validator','web','Validate sitemap XML syntax, URL count, absolute locations and common sitemap constraints.','<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>'],
 ['http-header-seo-checker','web','Review pasted response headers for indexing, canonical, compression, cache and security signals.','HTTP/2 200\nContent-Type: text/html; charset=utf-8\nCache-Control: public, max-age=300\nX-Robots-Tag: index, follow'],
 ['keyword-density-checker','text','Count 1-, 2- and 3-word phrase frequency and density in supplied content.','Search engines help people discover useful pages. Useful pages answer search questions clearly.'],
 ['heading-structure-analyzer','web','Analyze H1–H6 hierarchy from pasted HTML and flag missing or repeated heading levels.','<h1>Page title</h1><h2>First section</h2><h3>Details</h3>'],
 ['serp-snippet-preview','web','Preview an editable search title, URL and description in desktop and mobile-style layouts.','A useful page title\nhttps://example.com/guide\nA concise description that explains what the reader will learn.'],
 ['title-tag-width-checker','web','Review title and description character counts and approximate pixel widths for search snippets.','A useful page title\nA concise description for search visitors.'],
 ['anchor-text-analyzer','web','Extract link anchors from HTML and summarize descriptive, branded and generic text patterns.','<a href="https://example.com/guide">read the setup guide</a><a href="https://example.com">Example</a>'],
 ['open-graph-preview','web','Preview supplied Open Graph title, description, URL and image fields as a social share card.','Title, description, URL and image URL on separate lines'],
 ['serp-simulator','web','Compare several editable search snippets side by side; previews do not predict rankings or actual CTR.','One title, URL and description per line'],
 ['google-search-operator-builder','web','Build Google query strings using site, exact phrase, title, URL and exclusion operators.','site:example.com; phrase: guide'],
 ['featured-snippet-formatter','text','Format source material as a concise paragraph, numbered steps or comparison table for readability.','Paste verified source text'],
 ['internal-link-analyzer','web','Extract internal links from pasted HTML and summarize targets, anchors and relative paths.','Paste page HTML and site origin'],
 ['broken-link-checker','web','Extract and classify links from pasted HTML; verify status by supplying a browser-accessible crawl report.','Paste page HTML or a crawl CSV'],
 ['nofollow-checker','web','List links marked nofollow, sponsored or ugc from pasted HTML.','Paste page HTML'],
 ['backlink-anchor-distribution','web','Summarize backlink anchor text counts and branded, generic and exact-match categories from pasted CSV.','source_url,anchor_text\nhttps://site.test/a,Example brand\nhttps://site.test/b,read this guide'],
 ['local-business-schema-generator','web','Generate LocalBusiness JSON-LD from business name, address, phone, hours and coordinates.','Business details and opening hours'],
 ['nap-consistency-checker','web','Compare business name, address and phone values across supplied listings and highlight mismatches.','name,address,phone\nExample Cafe,10 Main Street,5551234567\nExample Café,10 Main St.,5551234567'],
 ['product-schema-generator','web','Generate Product JSON-LD with price, availability, brand and optional aggregate review data.','Product name, URL, price and availability'],
 ['product-title-optimizer','text','Suggest clearer ecommerce product-title variants while preserving supplied product facts and attributes.','Product name, key attributes and limits'],
 ['bulk-meta-tag-generator','text','Create title and meta description drafts from CSV product or page rows and supplied brand rules.','name,category,brand\nTrail bottle,Drinkware,North Trail\nDesk lamp,Lighting,Studio Home'],
 ['breadcrumb-schema-generator','web','Create BreadcrumbList JSON-LD from a sequence of page names and absolute URLs.','Home | https://example.com/\nProducts | https://example.com/products'],
 ['open-graph-generator','web','Generate Open Graph and social metadata tags for a page title, description and image URL.','Example page\nA clear description of the page.\nhttps://example.com/page\nhttps://example.com/social.jpg'],
 ['twitter-card-generator','web','Generate X/Twitter Card meta tags for a summary or large-image preview.','Example page\nA clear description of the page.\nhttps://example.com/page\nhttps://example.com/social.jpg'],
 ['social-share-image-sizer','files','Show recommended social sharing image dimensions and calculate a proportional fit for selected platforms.','1200 × 800'],
 ['google-analytics-utm-decoder','web','Decode UTM campaign parameters from a URL and display source, medium, campaign and content values.','https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=autumn'],
 ['log-file-analyzer','web','Summarize common and combined access log lines by status code, path, user agent and crawler.','192.0.2.4 - - [08/Nov/2026:10:00:00 +0000] "GET / HTTP/1.1" 200 1234'],
 ['crawl-budget-calculator','web','Estimate pages crawled per day from crawl frequency and inventory; it is a planning model, not Google data.','Pages: 50000; average crawl frequency: 0.2/day'],
 ['seo-roi-calculator','numbers','Estimate organic search revenue and ROI from visits, conversion rate, order value and SEO cost.','Visits 10000; conversion 2%; order value 80'],
 ['keyword-cannibalization-checker','web','Group URLs that target the same keyword from a supplied CSV for manual cannibalization review.','url,keyword\nhttps://example.com/guide-a,coffee grinder guide\nhttps://example.com/guide-b,coffee grinder guide'],
 ['hashtag-generator','text','Generate relevant hashtag ideas from a topic, audience and platform using DeepSeek.','Topic, audience and social platform'],
 ['image-aspect-ratio-resizer','files','Calculate exact proportional dimensions for a selected output width or height.','Input width and height; target width'],
 ['google-business-post-optimizer','text','Improve a Google Business Profile post for clarity and local relevance without inventing offers.','Paste a draft and verified business details'],
 ['word-to-pdf','files','Convert a DOCX document into a text-based PDF. Paragraphs are preserved; complex page layouts and embedded images may need a desktop office suite.','Choose a DOCX document'],
 ['pdf-to-excel','files','Extract selectable PDF text into an XLSX worksheet, grouping aligned text into approximate columns. Scanned pages require OCR first and table layout may need review.','Choose a text-based PDF'],
 ['jpg-to-pdf','files','Place a JPG or PNG image on a correctly sized PDF page and download it locally.','Choose a JPG or PNG image'],
 ['image-upscaler','files','Enlarge an image with high-quality browser interpolation and compare output dimensions. This is resampling, not AI detail reconstruction.','Choose an image and select a scale'],
 ['pdf-unlock','files','Remove PDF opening-password encryption in your browser when you know the password. This cannot bypass unknown passwords.','Choose an encrypted PDF and enter its password'],
 ['png-to-svg','files','Create a pixel-art style vector SVG from a small PNG by tracing its color regions. Best for icons and flat artwork, not photographs.','Choose a small PNG image'],
 ['gif-to-mp4','files','Record an animated GIF to a video file in browsers that support MP4 MediaRecorder. When MP4 encoding is unavailable, the tool reports that limitation.','Choose an animated GIF'],
 ['paycheck-calculator','numbers','Estimate a U.S. paycheck after federal income tax, Social Security and Medicare using 2026 federal brackets. State and local taxes are excluded.','Annual salary 65000; paid biweekly; single filer'],
 ['retirement-calculator','numbers','Project retirement savings from current balance, recurring contributions, years and an assumed annual return.','Current savings 25000; monthly contribution 500; 30 years'],
 ['tax-bracket-calculator','numbers','Estimate 2026 U.S. federal income tax by filing status and taxable income, showing marginal and effective rates. State tax and credits are excluded.','Taxable income 85000; single'],
 ['auto-loan-calculator','numbers','Estimate monthly auto-loan payments, total interest and payoff amount from price, down payment, APR and term.','Vehicle 32000; down payment 5000; APR 6.5%; 60 months'],
 ['square-footage-calculator','numbers','Calculate floor area for rectangular rooms and add multiple room measurements for a project estimate.','Room 1: 12 ft by 14 ft'],
 ['investment-calculator','numbers','Project compound investment growth with an initial balance, recurring contributions, return and compounding frequency.','Start 10000; add 300 monthly; annual return 7%; 20 years'],
 ['debt-payoff-calculator','numbers','Estimate payoff time, total interest and payment schedule for a fixed-rate balance and monthly payment.','Balance 8500; APR 19.9%; monthly payment 350'],
 ['inflation-calculator','numbers','Compare purchasing power across years using an assumed average annual inflation rate.','Today 1000; annual inflation 3%; 10 years'],
 ['website-speed-test','web','Measure browser-observed load and response timing for a URL that permits cross-origin requests. CORS may block many sites; this is not Lighthouse.','https://example.com'],
 ['backlink-checker','web','Analyze a CSV export of backlinks: referring domains, link attributes, anchor text and duplicate source URLs. No backlink score is invented.','source_url,target_url,anchor_text,rel\nhttps://site.example/a,https://example.com/page,Example,follow'],
 ['domain-authority-checker','web','Summarize authority metrics in a pasted SEO-tool export. Domain Authority is proprietary; this tool does not fabricate a live score.','domain,domain_authority,referring_domains,backlinks\nexample.com,42,120,980'],
 ['domain-age-checker','web','Look up domain registration events from public RDAP records where the registry provides them. Dates are not the same as a website launch date.','example.com'],
 ['ssl-certificate-checker','web','Check whether your browser can reach a site over HTTPS and report its response timing. This is a browser connection check, not a certificate-chain or expiry inspector.','https://example.com'],
 ['email-deliverability-checker','web','Check published SPF, DMARC and MX DNS records for a domain using Google DNS-over-HTTPS. This does not send a test email.','example.com'],
 ['google-cache-checker','web','Check whether Google’s public cached-page feature is available and build current indexed-page search links. Google retired its public cache links; no stale cache status is fabricated.','https://example.com'],
 ['page-size-checker','web','Estimate page transfer size from a pasted browser resource report or analyze supplied HTML and asset sizes. Cross-origin pages may block browser inspection.','HTML KB: 40\nCSS KB: 80\nJavaScript KB: 300\nImages KB: 900'],
 ['paraphrasing-tool','text','Rewrite supplied text for clarity and a requested tone using DeepSeek. Preserve meaning and review the draft before use.','Rewrite this paragraph in a clearer, more concise style.'],
 ['plagiarism-checker','text','Compare two supplied passages for exact phrase overlap and word-level similarity locally. This is a comparison aid, not a web-wide plagiarism search.','The quick brown fox jumps over the lazy dog.\n---\nA quick brown fox jumps over a sleepy dog.'],
 ['text-to-speech','text','Read text aloud with the speech voices available in your browser. Voice availability depends on your device; audio is not uploaded.','This is a sample sentence. Click Read aloud to hear it.'],
 ['article-rewriter','text','Create a clearer draft of an article passage with DeepSeek while preserving factual claims and attribution.','Paste a passage and describe the desired rewrite.'],
 ['paragraph-generator','text','Draft one focused paragraph from a topic, audience, tone and key points using DeepSeek.','Topic, audience, tone and facts to include'],
 ['sentence-counter','text','Count sentences, words, characters and average sentence length with transparent punctuation handling.','Paste text to count'],
 ['meme-generator','files','Add top and bottom captions to your own image in the browser and download a meme image.','When the plan finally works'],
 ['invoice-template','text','Create a printable invoice layout with editable seller, client, dates, line items, tax and payment notes.','Enter invoice and line-item details'],
 ['barcode-generator','text','Generate a downloadable Code 39 barcode for letters, digits and supported punctuation.','CDT-2026'],
 ['signature-generator','files','Type a signature in your browser and save it as a transparent PNG.','Alex Morgan'],
 ['receipt-maker','text','Create a printable itemized receipt with merchant, date, items, tax and payment method.','Enter merchant and purchase details'],
 ['fake-data-generator','text','Generate fictional sample names, emails on example.com, phone numbers and addresses for test fixtures.','Rows: 20; format: JSON'],
 ['ovulation-calculator','numbers','Estimate a fertile-window date range from the last period and cycle length. Calendar estimates cannot predict ovulation reliably.','Last period start; cycle length 28 days'],
 ['pregnancy-week-calculator','numbers','Estimate gestational week and day from the last menstrual period date. Confirm dating with a clinician.','Last menstrual period date'],
 ['ideal-weight-calculator','numbers','Compare several adult height-based reference formulas. These are rough population estimates, not personal health targets.','Height 170 cm'],
 ['blood-pressure-chart','numbers','Classify a blood-pressure reading using adult U.S. AHA categories and show when to seek urgent help. A single reading is not a diagnosis.','Systolic 120; diastolic 80'],
 ['html-to-pdf','text','Create a printable PDF from plain text or sanitized HTML content using a browser print dialog. Layout depends on browser print settings.','<h1>My document</h1><p>Ready to print and save as a PDF.</p>'],
 ['regex-generator','text','Build a regular expression from a common matching task and test it against sample text. Review generated patterns before production use.','Contact hello@example.com or support@sample.org for help.'],
 ['css-to-tailwind','text','Translate common CSS declarations into Tailwind utility classes and list declarations that need manual review.','display: flex; gap: 1rem; padding: 1rem;'],
 ['sql-to-json','text','Convert a safe, simple SQL INSERT statement into JSON records while preserving quoted strings and numeric-looking identifiers.','INSERT INTO users (id, name) VALUES (001, \'Ada\');'],
 ['youtube-thumbnail-maker','files','Create a custom YouTube thumbnail from your own image, title and subtitle in the browser.','A better way to organize your week'],
 ['tiktok-caption-generator','text','Draft TikTok caption options from your topic and verified details using DeepSeek.','Topic, audience, call to action and tone'],
 ['facebook-post-generator','text','Draft Facebook post options for a supplied announcement using DeepSeek without inventing offers or dates.','Paste the facts and desired tone'],
 ['amazon-listing-optimizer','text','Improve Amazon listing title and bullet readability from supplied product facts using DeepSeek. Verify marketplace policies before publishing.','Product facts, category and target keywords'],
 ['business-card-maker','text','Design a simple printable business card from supplied contact details and download an SVG.','Name, role, company, email and phone'],
 ['list-deduplicator','text','Remove duplicate lines from a list with optional case-insensitive comparison while preserving first-seen order.','apple\nbanana\nApple\npear'],
 ['photo-collage-maker','files','Arrange 2–6 photos in a grid collage. Choose a layout, set spacing, and download the combined image as PNG.','Upload 2–6 photos'],
 ['ppt-to-pdf','files','Convert a PowerPoint PPTX presentation into a text-based PDF outline. Slide titles and bullet text are preserved; complex layouts need a desktop office suite.','Choose a PPTX file'],
];

const titleFromSlug = (slug: string) => slug.split('-').map(w => ({ api: 'API', seo: 'SEO', xml: 'XML', json: 'JSON', jwt: 'JWT', qr: 'QR', pdf: 'PDF', html: 'HTML', css: 'CSS', csv: 'CSV', url: 'URL', utm: 'UTM', og: 'Open Graph', hvac: 'HVAC', iban: 'IBAN', nap: 'NAP', btu: 'BTU', roi: 'ROI', ab: 'A/B', ai: 'AI', lsi: 'LSI', serp: 'SERP', sitemap: 'Sitemap', hreflang: 'Hreflang', favicon: 'Favicon', chmod: 'Chmod', vcard: 'vCard', bac: 'BAC' } as Record<string,string>)[w] ?? w[0].toUpperCase()+w.slice(1)).join(' ');
const fieldPresets: Record<string, GrowthField[]> = {
 'tip-split-calculator':[numberField('bill','Bill amount','100'),numberField('tip','Tip percentage (%)','18',0,100),numberField('people','Number of people','3',1,1000),numberField('unequal','Additional amount for one person','0')],
 'investment-return-calculator':[numberField('initial','Initial investment','10000'),numberField('annual','Annual return (%)','7',-100,1000),numberField('years','Years','10',0,100),numberField('dividend','Annual dividend yield (%)','2',0,100),numberField('inflation','Annual inflation (%)','2.5',-99,1000),numberField('tax','Tax on gains (%)','15',0,100)],
 'rent-vs-buy-calculator':[numberField('rent','Monthly rent','1600'),numberField('home','Home purchase price','280000'),numberField('down','Down payment','56000'),numberField('mortgageRate','Mortgage interest (%)','6',0,100),numberField('years','Years','7',1,100),numberField('appreciation','Annual home appreciation (%)','3',-100,1000),numberField('maintenance','Annual maintenance (%)','1',0,100)],
 'salary-after-tax-calculator':[numberField('salary','Gross annual salary','60000'),selectField('country','Country (simplified estimate)','US',['US','UK','Canada','Australia','Germany','France','Other']),numberField('taxRate','Estimated effective tax rate (%)','25',0,100)],
 'currency-exchange-fee-calculator':[numberField('amount','Amount to exchange','500'),numberField('rate','Exchange rate (units received per unit sent)','0.92',0.000001,1000000),numberField('percent','Percentage fee (%)','2',0,100),numberField('fixed','Fixed fee in sent currency','0')],
 'electricity-usage-calculator':[numberField('watts','Device power (watts)','100'),numberField('hours','Hours per day','6',0,24),numberField('days','Days','30',1,366),numberField('rate','Price per kWh','0.25')],
 'down-payment-savings-calculator':[numberField('target','Down-payment goal','50000'),numberField('saved','Already saved','8000'),numberField('months','Months to goal','48',1,1200),numberField('interest','Annual savings interest (%)','0',0,1000)],
 'water-intake-calculator':[numberField('weight','Body weight (kg)','70',1,500),numberField('activity','Additional activity hours','1',0,24)],
 'macro-nutrient-calculator':[numberField('calories','Daily calorie target','2200',1,100000),selectField('goal','Goal','Maintain',['Lose weight','Maintain','Gain muscle'])],
 'one-rep-max-calculator':[numberField('weight','Lifted weight (kg or lb)','80',0.1),numberField('reps','Repetitions','8',1,30)],
 'body-fat-percentage-calculator':[selectField('sex','Navy formula','Male',['Male','Female']),numberField('height','Height (cm)','175',1),numberField('waist','Waist circumference (cm)','85',1),numberField('neck','Neck circumference (cm)','38',1),numberField('hip','Hip circumference (cm; female formula)','100',1)],
 'pregnancy-due-date-calculator':[dateField('lmp','First day of last menstrual period'),numberField('cycle','Typical cycle length (days)','28',20,45)],
 'blood-alcohol-calculator':[numberField('weight','Body weight (kg)','70',20,500),numberField('drinks','Standard drinks consumed','2',0,100),numberField('hours','Hours since drinking began','2',0,48),selectField('sex','Widmark estimate profile','Male',['Male','Female'])],
 'meeting-cost-calculator':[numberField('people','Attendees','6',1,10000),numberField('rate','Average loaded hourly rate','45'),numberField('minutes','Meeting duration (minutes)','45',1,1440)],
 'concrete-steps-calculator':[numberField('count','Number of steps','8',1,1000),numberField('width','Step width (m)','1',0.01),numberField('rise','Step rise (cm)','18',0.1),numberField('run','Step run (cm)','28',0.1),numberField('thickness','Concrete thickness (cm)','10',0.1)],
 'curtain-fabric-calculator':[numberField('window','Window width (cm)','180',1),selectField('fullness','Fabric fullness','2',['1.5','2','2.5','3']),numberField('fabric','Fabric width (cm)','140',1),numberField('hem','Hem and heading allowance (cm)','30',0)],
 'hvac-btu-calculator':[numberField('area','Room area (m²)','20',0.1),numberField('ceiling','Ceiling height (m)','2.5',0.1),numberField('sun','Sun/heat adjustment (%)','0',-50,100)],
 'ab-test-significance-calculator':[numberField('conversionsA','A conversions','120',0),numberField('visitorsA','A visitors','2000',1),numberField('conversionsB','B conversions','145',0),numberField('visitorsB','B visitors','2100',1),numberField('alpha','Significance level (%)','5',0.1,50)],
 'customer-lifetime-value-calculator':[numberField('order','Average order value','60'),numberField('frequency','Purchases per year','4',0,10000),numberField('years','Customer lifetime (years)','3',0,10000),numberField('margin','Gross margin (%)','60',0,100)],
 'statistics-hypothesis-test':[numberField('successes','Observed successes','54',0),numberField('trials','Number of trials','100',1),numberField('expected','Hypothesized proportion (%)','50',0.01,99.99),numberField('alpha','Significance level (%)','5',0.1,50)],
 'page-speed-score-estimator':[numberField('html','HTML size (KB)','30'),numberField('css','CSS size (KB)','80'),numberField('js','JavaScript size (KB)','250'),numberField('images','Images total (KB)','900'),numberField('connection','Estimated connection (Mbps)','20',0.01)],
 'core-web-vitals-checker':[numberField('lcp','LCP (seconds)','2.5'),numberField('inp','INP (milliseconds)','200'),numberField('cls','CLS','0.1'),numberField('ttfb','TTFB (milliseconds)','800')],
 'crawl-budget-calculator':[numberField('pages','Pages on site','50000',1),numberField('frequency','Crawls per page per day','0.2',0)],
 'seo-roi-calculator':[numberField('visits','Monthly organic visits','10000'),numberField('conversion','Conversion rate (%)','2',0,100),numberField('order','Average order value','80'),numberField('cost','Monthly SEO cost','3000')],
 'age-in-days-calculator':[dateField('birthDate','Date of birth','1990-05-10')],
 'moving-checklist-generator':[dateField('moveDate','Planned move date','2026-12-01')],
 'robots-txt-tester':[textField('url','Full URL to check','https://example.com/')],
 'structured-data-generator':[selectField('type','Schema type','Article',['Article','Product','FAQPage','HowTo','Recipe','Event','LocalBusiness'])],
 'google-search-operator-builder':[textField('site','Site/domain'),textField('title','Words in title'),textField('url','Words in URL'),textField('phrase','Exact phrase'),textField('exclude','Exclude term')],
 'title-tag-width-checker':[],
 'serp-snippet-preview':[],
 'open-graph-preview':[textField('title','Title'),textField('description','Description')],
 'pomodoro-timer':[numberField('focus','Focus duration (minutes)','25',1,180),numberField('break','Break duration (minutes)','5',1,60)],
 'countdown-timer':[dateField('date','Event date','2026-12-31'),textField('time','Event time (24-hour)','12:00'),textField('event','Event name','New Year')],
 'time-zone-meeting-planner':[textField('sourceZone','Source IANA time zone (e.g. Europe/London)')],
 'api-response-time-tester':[textField('url','HTTPS URL to measure')],
 'subscription-cost-tracker':[],
 'image-aspect-ratio-resizer':[numberField('width','Original width (px)','1920',1),numberField('height','Original height (px)','1080',1),selectField('axis','Set new dimension','Width',['Width','Height']),numberField('target','New size (px)','800',1)],
 'citation-formatter':[selectField('style','Citation style','APA 7',['APA 7','MLA 9','Chicago Author-Date'])],
 'featured-snippet-formatter':[selectField('format','Output format','paragraph',['paragraph','list','table'])],
 'local-business-schema-generator':[textField('name','Business name'),textField('url','Website URL','https://example.com'),textField('phone','Business phone'),textField('street','Street address'),textField('city','City'),textField('postal','Postal code'),textField('country','Country code')],
 'product-schema-generator':[textField('name','Product name'),textField('url','Product URL','https://example.com/product'),textField('price','Price','0'),textField('currency','Currency','USD'),textField('availability','Availability','InStock'),textField('brand','Brand')],
 'google-analytics-utm-decoder':[textField('url','Tagged URL','https://example.com/?utm_source=newsletter&utm_medium=email')],
 'phone-number-formatter':[textField('callingCode','Country calling code (digits only)','1'),selectField('format','Output format','International',['International','National'])],
 'paycheck-calculator':[numberField('salary','Gross annual salary','65000',0),selectField('payFrequency','Pay frequency','Biweekly',['Weekly','Biweekly','Semimonthly','Monthly']),selectField('filing','Federal filing status','Single',['Single','Married filing jointly','Head of household']),numberField('extra','Additional withholding per paycheck','0',0)],
 'retirement-calculator':[numberField('age','Current age','35',18,100),numberField('retireAge','Retirement age','67',19,110),numberField('balance','Current retirement savings','25000',0),numberField('monthly','Monthly contribution','500',0),numberField('return','Assumed annual return (%)','6',-99,100)],
 'tax-bracket-calculator':[numberField('income','2026 taxable income (USD)','85000',0),selectField('filing','Filing status','Single',['Single','Married filing jointly','Married filing separately','Head of household'])],
 'auto-loan-calculator':[numberField('price','Vehicle price','32000',0),numberField('down','Down payment and trade-in','5000',0),numberField('apr','Annual percentage rate (%)','6.5',0,100),numberField('months','Loan term (months)','60',1,120)],
 'square-footage-calculator':[numberField('length','Room length (ft)','12',0.01),numberField('width','Room width (ft)','14',0.01),numberField('rooms','Number of identical rooms','1',1,100)],
 'investment-calculator':[numberField('initial','Initial investment','10000',0),numberField('monthly','Monthly contribution','300',0),numberField('rate','Annual return (%)','7',-99,1000),numberField('years','Investment period (years)','20',0.1,100),selectField('compounding','Compounding','Monthly',['Monthly','Quarterly','Annually'])],
 'debt-payoff-calculator':[numberField('balance','Current balance','8500',0.01),numberField('apr','Annual percentage rate (%)','19.9',0,1000),numberField('payment','Monthly payment','350',0.01)],
 'inflation-calculator':[numberField('amount','Starting amount','1000',0),numberField('inflation','Average annual inflation (%)','3',-99,1000),numberField('years','Number of years','10',0,1000)],
 'ovulation-calculator':[dateField('period','First day of last period'),numberField('cycle','Average cycle length (days)','28',21,45)],
 'pregnancy-week-calculator':[dateField('period','First day of last menstrual period')],
 'ideal-weight-calculator':[numberField('height','Height (cm)','170',100,250),selectField('sex','Reference formula','Female',['Female','Male'])],
 'blood-pressure-chart':[numberField('systolic','Systolic pressure (mmHg)','120',50,300),numberField('diastolic','Diastolic pressure (mmHg)','80',30,200)],
 'page-size-checker':[numberField('html','HTML transfer size (KB)','40',0),numberField('css','CSS total size (KB)','80',0),numberField('javascript','JavaScript total size (KB)','300',0),numberField('images','Image total size (KB)','900',0),numberField('other','Other resources (KB)','50',0)],
 'regex-generator':[selectField('pattern','Pattern type','email',['email','url','digits','phone','date','hex','zipcode'])],
 'sentence-counter':[],
 'fake-data-generator':[numberField('count','Number of records','20',1,5000),selectField('format','Output format','JSON',['JSON','CSV'])],
 'signature-generator':[],
 'business-card-maker':[],
 'meme-generator':[],
 'youtube-thumbnail-maker':[],
 'jpg-to-pdf':[],
 'image-upscaler':[selectField('scale','Upscale factor','2',['2','3','4']),selectField('format','Output format','image/png',['image/png','image/jpeg','image/webp'])],
 'pdf-unlock':[],
 'word-to-pdf':[numberField('fontSize','PDF text size (points)','11',8,24)],
 'pdf-to-excel':[numberField('sheet','PDF page limit','20',1,50)],
 'gif-to-mp4':[],
 'png-to-svg':[numberField('colors','Maximum colors','8',2,16),numberField('resolution','Trace resolution (pixels per side)','64',8,128)],
 'photo-collage-maker':[selectField('layout','Layout','2×2',['2×1','2×2','3×2','1×3']),numberField('gap','Gap (px)','8',0,40)],
 'ppt-to-pdf':[numberField('fontSize','PDF text size (points)','11',8,24)],
 'paraphrasing-tool':[textField('brief','Text and desired style')],
 'article-rewriter':[textField('brief','Text and rewrite goals')],
 'paragraph-generator':[textField('brief','Topic, audience and key facts')],
 'tiktok-caption-generator':[textField('brief','Topic, audience and tone')],
 'facebook-post-generator':[textField('brief','Verified announcement details')],
 'amazon-listing-optimizer':[textField('brief','Product facts and target keywords')],
};
const make = ([slug, category, description, example = 'Enter the text or values required above.', fields = []]: Entry): GrowthTool => {
  fields = fieldPresets[slug] ?? fields;
  const title = titleFromSlug(slug);
  const isImage = category === 'files' && ['color-palette-from-image','favicon-from-image','image-background-remover'].includes(slug);
  const ai = aiPrompts[slug];
  const server: Record<string, NonNullable<GrowthTool['server']>> = {
    'word-to-pdf': { input: 'files', accept: '.docx' },
    'pdf-to-excel': { input: 'files', accept: '.pdf' },
    'jpg-to-pdf': { input: 'files', accept: '.jpg,.jpeg,.png' },
    'png-to-svg': { input: 'files', accept: '.png' },
    'ppt-to-pdf': { input: 'files', accept: '.pptx' },
  };
  const isServer = !!server[slug];
  const external=['domain-age-checker','website-speed-test','email-deliverability-checker','api-response-time-tester','ssl-certificate-checker'].includes(slug);
  const privacy = slug==='image-background-remover'?'Removing the background sends your image to Leonardo.Ai after you give consent. Use a photo you have permission to share.':isServer ? 'Files are sent to the conversion server when you start the conversion.'
    : ai ? 'Your text is sent to DeepSeek when you submit it. Leave out confidential information.'
    : external ? 'Running this lookup sends a network request. Only enter public addresses.'
    : 'This tool processes input in your browser.';
  const fieldsOnly = fields.length>0 && ((category==='numbers'&&!['tip-split-calculator','time-zone-meeting-planner','phone-number-formatter','iban-validator'].includes(slug))||['image-aspect-ratio-resizer','page-size-checker','page-speed-score-estimator','crawl-budget-calculator','seo-roi-calculator','age-in-days-calculator','moving-checklist-generator','fake-data-generator','google-analytics-utm-decoder','pomodoro-timer','countdown-timer'].includes(slug));
  const action = slug==='pdf-unlock'?'Unlock PDF':slug==='subscription-cost-tracker'?'Total subscriptions':slug==='barcode-generator'?'Create barcode':slug==='chmod-calculator'?'Convert permissions':slug==='image-aspect-ratio-resizer'?'Calculate dimensions':slug.endsWith('-calculator')?'Calculate':`Run ${title}`;
  const inputLabel = slug==='subscription-cost-tracker'?'One subscription per line (name, amount, frequency)':slug==='chmod-calculator'?'Permissions (755 or rwxr-xr-x)':slug==='barcode-generator'?'Code 39 text':slug==='regex-generator'?'Sample text to test':'Your input';
  const guides:Record<string,string[]> = {
    'subscription-cost-tracker':['Use one line per subscription, with commas between the name, price and frequency.','Choose weekly, monthly, quarterly or yearly for each row. Use the same currency throughout.','Select Total subscriptions to compare monthly and annual costs.'],
    'pdf-unlock':['Choose the encrypted PDF from your device.','Enter its current opening password.','Select Unlock PDF to download an unencrypted copy. Keep the original file safe.'],
    'pdf-password-protector':['Choose a PDF under 50 MiB.','Set an opening password of at least eight characters. Keep a safe copy of it.','Select Add AES-256 password and check the downloaded PDF.'],
    'image-aspect-ratio-resizer':['Enter the original pixel width and height.','Select which dimension to change and enter its new size in pixels.','Calculate the dimensions, then use Image Resizer to apply them to a photo.'],
    'barcode-generator':['Enter up to 60 characters. Use letters, digits or Code 39 punctuation.','Select Create barcode to preview the bars.','Download the SVG and test a printed copy with your scanner.'],
    'chmod-calculator':['Enter three octal digits from 0 to 7, or nine permission characters.','Try 755 or rwxr-xr-x to see the same permissions in both formats.','Select Convert permissions to check the owner, group and other permissions.'],
    'json-path-tester':['Paste the JSON document first.','Add a line with three hyphens, then enter a path such as $.items[*].name on the next line.','Run the test to inspect the matching values.'],
    'tip-split-calculator':['Enter the bill, tip rate and number of people.','Clear the optional subtotals for equal shares. For different shares, enter a name and subtotal per line.','Calculate and compare the total with your receipt.'],
    'image-background-remover':['Select a PNG, JPEG or WebP image.','Review the upload notice and consent to processing by Leonardo.Ai.','Start the removal and save the transparent PNG.'],
    'text-to-speech':['Paste a passage to read aloud.','Choose an available voice and a comfortable speed.','Select Read aloud to listen to the passage.'],
  };
  const steps = guides[slug] ?? (isServer ? ['Choose a '+server[slug].accept+' file from your device.', 'Check the options and select '+action+'.', 'Download the converted file and check it before deleting the original.']
    : isImage||['photo-collage-maker','image-upscaler','gif-to-mp4'].includes(slug)?['Select a source file from your device.','Review the file type and size shown in the upload area.','Start processing and check the result before saving it.']
    : [fieldsOnly?'Enter your own values in the labeled fields.':ai?'Enter your text and instructions. Leave out personal data.':'Replace the example with your own input.',
       fields.length?'Check '+fields.slice(0,3).map(f=>f.label).join(', ')+'.':'Keep the same line breaks and separators as the example.',
       'Select '+action+' to see the result.']);
  const catLabel: Record<string, string> = { files: 'file tool', numbers: 'calculator', data: 'data tool', code: 'developer tool', text: 'text tool', encoding: 'encoding tool', security: 'security tool', web: 'SEO tool', live: 'lookup tool', ai: 'AI writing tool', css: 'design tool' };
  const kind = catLabel[category] ?? 'tool';
  return { slug, title, description, kind: fieldsOnly ? 'design' : isImage || slug === 'image-upscaler' || slug === 'photo-collage-maker' ? 'image' : 'text', example: fieldsOnly?'':slug==='tip-split-calculator'?'Individual meal subtotals are entered in the second box.':example, ...(slug==='tip-split-calculator'?{exampleB:'Alex,30\nSam,45\nJordan,25',secondInputLabel:'Optional meal subtotal per person (name, amount)'}:{}), ...(server[slug]?{server:server[slug]}:{}), ...(ai?{ai:true,aiPrompt:ai.prompt,aiPlaceholder:ai.placeholder}:{ }), action, extension: ['pdf-password-protector','jpg-to-pdf','word-to-pdf','ppt-to-pdf'].includes(slug)?'pdf':slug==='png-to-svg'||slug==='barcode-generator'||slug==='business-card-maker'?'svg':slug.includes('sitemap')?'xml':slug.includes('generator')?'txt':'txt', inputLabel, fields, steps,
    sections: [{heading: `What does ${title} do?`,body:description},{heading:'Working with your input',body:steps.join(' ')},{heading:'Where your data goes',body:privacy}],
    faq:{question:`Do I need an account to use ${title}?`,answer:`No. You can use this ${kind} for free without an account. ${privacy}`}, related: [], modified: '2026-11-08' };
};
const aiPrompts: Record<string,{prompt:string;placeholder:string}> = {
 'paraphrasing-tool':{prompt:'Paraphrase the user-provided text in the requested style while preserving meaning, attribution, and factual claims. Do not help conceal plagiarism or remove required citations.',placeholder:'Paste text and describe the requested style…'},
 'article-rewriter':{prompt:'Rewrite the supplied article passage for clarity and readability. Preserve all facts, caveats, names, numbers and citations. Never invent sources or claims.',placeholder:'Paste the passage and describe the rewrite goals…'},
 'paragraph-generator':{prompt:'Write one focused paragraph using only the topic, audience and verified facts provided. Do not invent statistics, quotations or citations.',placeholder:'Topic, target reader, tone and verified facts…'},
 'tiktok-caption-generator':{prompt:'Create three concise TikTok caption options based only on the supplied details. Keep requested tone, avoid unsupported claims, and do not guarantee reach or virality.',placeholder:'Topic, audience, key facts and tone…'},
 'facebook-post-generator':{prompt:'Draft two natural Facebook post options using only supplied facts. Do not invent dates, prices, offers, outcomes or links.',placeholder:'Paste verified announcement details and preferred tone…'},
 'amazon-listing-optimizer':{prompt:'Improve a marketplace product title and bullets using only supplied facts. Do not add certifications, compatibility, safety, medical or performance claims. Avoid keyword stuffing and remind the user to verify current marketplace policies.',placeholder:'Product category, verified features, audience and target keywords…'},
};
const aiOwned = new Set(['grammar-fixer','tone-analyzer','headline-analyzer','env-variable-generator','hashtag-generator','keyword-clustering-tool','lsi-keyword-generator','seo-content-brief-generator','title-tag-generator','content-gap-analyzer','seo-text-optimizer','question-generator','blog-title-generator','google-business-post-optimizer','product-title-optimizer']);
const built = entries.filter(([slug]) => !aiOwned.has(slug) && slug!=='core-web-vitals-checker').map(make);
const byCategory = new Map<string, string[]>();
for (const t of built) { const cat = entries.find(e => e[0] === t.slug)?.[1] ?? ''; const arr = byCategory.get(cat) ?? []; arr.push(t.slug); byCategory.set(cat, arr); }
for (const t of built) {
  const cat = entries.find(e => e[0] === t.slug)?.[1] ?? '';
  const words = new Set(t.slug.split('-'));
  const scored = built.filter(s => s.slug !== t.slug).map(s => {
    const sCat = entries.find(e => e[0] === s.slug)?.[1] ?? '';
    let score = sCat === cat ? 2 : 0;
    for (const w of s.slug.split('-')) if (words.has(w) && w.length > 2) score += 3;
    return { slug: s.slug, score };
  }).sort((a, b) => b.score - a.score);
  t.related = scored.slice(0, 4).filter(s => s.score > 0).map(s => s.slug);
  if (t.related.length < 4) {
    const siblings = (byCategory.get(cat) ?? []).filter(s => s !== t.slug && !t.related.includes(s));
    t.related.push(...siblings.slice(0, 4 - t.related.length));
  }
}
export const requestedTools: GrowthTool[] = built;
export const requestedToolCategories = Object.fromEntries(entries.map(([slug, category]) => [slug, category])) as Record<string, string>;
