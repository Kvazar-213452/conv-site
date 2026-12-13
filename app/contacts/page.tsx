export const dynamic = "force-static";

import Contact from "./Contact";
import { pageMetadata } from '@/component/ContentSeo';

export const metadata = pageMetadata(
  'Contact converterdevtools Support',
  'Report a problem with a converter, suggest a new tool or ask about file processing and privacy. Include the tool name and steps to reproduce the issue.',
  '/contacts'
);

export default function ContactPage() {
  return (
    <Contact />
  );
}