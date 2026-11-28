import Link from "next/link";
import { siteText } from "@/lib/content";
import { SITE_NAME } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted sm:grid-cols-3">
        <div>
          <p className="font-semibold text-ink">{SITE_NAME}</p>
          <p className="mt-2">{siteText.honesty}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            <li><Link className="hover:text-ink" href="/start/">How to use this site</Link></li>
            <li><Link className="hover:text-ink" href="/method/">Think like a genius</Link></li>
            <li><Link className="hover:text-ink" href="/search/">Search</Link></li>
            <li><Link className="hover:text-ink" href="/settings/">Settings and backup</Link></li>
          </ul>
        </nav>
        <p>Your progress is saved only in this browser. Make a backup on the Settings page.</p>
      </div>
    </footer>
  );
}
