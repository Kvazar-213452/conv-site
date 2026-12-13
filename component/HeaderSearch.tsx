import { Search } from "lucide-react";
import Link from "next/link";

export default function HeaderSearch() {
  return (
    <Link href="/tools#tool-search" prefetch={false} className="header-search-trigger" aria-label="Search tools">
      <Search size={15} aria-hidden="true" />
      <span>Search</span>
      <kbd>/</kbd>
    </Link>
  );
}
