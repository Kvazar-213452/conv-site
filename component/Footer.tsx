import Link from "next/link";
import { GITHUB, NAME_MAKE } from "@/lib/config";

import "@/style/footer.css";

export default function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <span className="footer-text">
          © 2026 {NAME_MAKE}. All rights reserved.
        </span>

        <nav className="footer-links" aria-label="Footer navigation">
          <Link prefetch={false} href="/privacy-policy">
            Privacy
          </Link>

          <Link prefetch={false} href={GITHUB}>
            Github
          </Link>

          <Link prefetch={false} href="/terms-of-service">
            Terms of service
          </Link>

          <Link prefetch={false} href="/contacts">
            Contacts
          </Link>
        </nav>
      </div>
    </footer>
  );
}