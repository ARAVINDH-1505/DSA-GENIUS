/** Site-wide names and the main navigation. */

export const SITE_NAME = "DSA Genius";
export const SITE_DESCRIPTION =
  "Learn Data Structures and Algorithms from zero to interview level, with step-by-step animations and code in C, Java, and Python.";

export type NavItem = { href: string; label: string };

export const MAIN_NAV: NavItem[] = [
  { href: "/learn/", label: "Learn" },
  { href: "/roadmap/", label: "Roadmap" },
  { href: "/patterns/", label: "Pattern map" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/playground/", label: "Playground" },
  { href: "/dashboard/", label: "My progress" },
];
