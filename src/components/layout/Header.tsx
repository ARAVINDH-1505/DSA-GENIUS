"use client";
/**
 * The top bar: logo, main links, search, theme, and settings.
 * On small screens the links move into a menu that opens with a button.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, Settings, X } from "lucide-react";
import { MAIN_NAV, SITE_NAME } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";
import { SearchDialog } from "@/components/search/SearchDialog";

/** True if the current page is this link or a page under it. Trailing slashes are ignored. */
function isActive(pathname: string, href: string): boolean {
  const p = pathname.replace(/\/+$/, "") || "/";
  const h = href.replace(/\/+$/, "") || "/";
  return p === h || p.startsWith(`${h}/`);
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Close the mobile menu when the page changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  // Keyboard shortcut: Ctrl+K or Cmd+K, or "/" when not typing, opens search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-ink">
          <Logo />
          <span className="text-lg tracking-tight">{SITE_NAME}</span>
        </Link>

        <nav aria-label="Main" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-card-2 hover:text-ink aria-[current=page]:bg-card-2 aria-[current=page]:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm text-muted hover:bg-card-2"
            aria-label="Search the site"
          >
            <Search size={16} aria-hidden />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-line px-1.5 text-xs sm:inline">Ctrl K</kbd>
          </button>
          <ThemeToggle />
          <Link
            href="/settings/"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-ink hover:bg-card-2 sm:inline-flex"
            aria-label="Settings"
            title="Settings"
          >
            <Settings size={18} aria-hidden />
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-ink lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-line bg-bg px-4 pb-4 lg:hidden">
          <ul className="flex flex-col gap-1 pt-2">
            {[...MAIN_NAV, { href: "/settings/", label: "Settings" }].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="block rounded-lg px-3 py-3 font-medium text-ink hover:bg-card-2 aria-[current=page]:bg-card-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

/** The site logo: three bars of different heights with a pointer arrow, drawn in SVG. */
function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <rect x="2" y="14" width="6" height="12" rx="1.5" fill="var(--s-compare)" />
      <rect x="11" y="6" width="6" height="20" rx="1.5" fill="var(--s-done)" />
      <rect x="20" y="10" width="6" height="16" rx="1.5" fill="var(--s-pointer)" />
      <path d="M14 1 l3 3 h-6 z" fill="var(--s-changed)" />
    </svg>
  );
}
