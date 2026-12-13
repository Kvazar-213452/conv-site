export const dynamic = "force-static";

import TermsOfService from "./TermsOfService";
import { pageMetadata } from '@/component/ContentSeo';

export const metadata = pageMetadata(
  'Terms of Service',
  'Read the terms for using converterdevtools tools, including acceptable use, ownership of your content and limits on the service.',
  '/terms-of-service'
);

export default function TermsOfServicePagePage() {
  return (
    <TermsOfService />
  );
}