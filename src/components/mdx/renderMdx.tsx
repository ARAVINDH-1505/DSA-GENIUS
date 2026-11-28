/**
 * Turns an MDX file into React at build time.
 * The glossary plugin adds tooltips to the first use of each technical word.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import { glossary } from "@/lib/content";
import { remarkGlossary } from "@/lib/glossaryLink";
import remarkGfm from "remark-gfm";
import { pageFrontmatterSchema, type PageFrontmatter } from "@/content/schema";
import { T } from "@/components/glossary/T";
import { Callout } from "./Callout";
import { ArrayFigure, TreeFigure } from "./Figures";

/** "Real-life example" -> "real-life-example". Used for heading anchors. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) return textOf((node as { props: { children?: React.ReactNode } }).props.children);
  return "";
}

/** Level-2 headings get an id, so the table of contents can link to them. */
function H2({ children }: { children?: React.ReactNode }) {
  return <h2 id={slugify(textOf(children))}>{children}</h2>;
}

/** Wide tables scroll sideways inside their own box, so the page never gets wider than the screen. */
function Table(props: React.ComponentProps<"table">) {
  return (
    <div className="my-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table {...props} className="!my-0" />
    </div>
  );
}

/** Components that MDX files may use. */
export const mdxComponents = { T, Callout, ArrayFigure, TreeFigure, h2: H2, table: Table };

export async function renderMdx(source: string) {
  return compileMDX<Record<string, unknown>>({
    source,
    components: mdxComponents,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        // The plugin type from unified is wider than ours; the shape is checked by tests.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        remarkPlugins: [remarkGfm, [remarkGlossary as any, { terms: glossary }]],
      },
    },
  });
}

const PAGES_DIR = path.join(process.cwd(), "content", "pages");

/** Loads content/pages/<slug>.mdx and returns its front matter and rendered body. */
export async function loadPage(slug: string): Promise<{ meta: PageFrontmatter; content: React.ReactElement }> {
  const source = await fs.readFile(path.join(PAGES_DIR, `${slug}.mdx`), "utf8");
  const { content, frontmatter } = await renderMdx(source);
  return { meta: pageFrontmatterSchema.parse(frontmatter), content };
}
