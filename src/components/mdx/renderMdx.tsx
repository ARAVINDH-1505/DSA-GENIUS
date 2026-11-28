/**
 * Turns an MDX file into React at build time.
 * The glossary plugin adds tooltips to the first use of each technical word.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { compileMDX } from "next-mdx-remote/rsc";
import { glossary } from "@/lib/content";
import { remarkGlossary } from "@/lib/glossaryLink";
import { pageFrontmatterSchema, type PageFrontmatter } from "@/content/schema";
import { T } from "@/components/glossary/T";
import { Callout } from "./Callout";

/** Components that MDX files may use. */
export const mdxComponents = { T, Callout };

export async function renderMdx(source: string) {
  return compileMDX<Record<string, unknown>>({
    source,
    components: mdxComponents,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        // The plugin type from unified is wider than ours; the shape is checked by tests.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        remarkPlugins: [[remarkGlossary as any, { terms: glossary }]],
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
