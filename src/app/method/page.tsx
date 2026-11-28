import type { Metadata } from "next";
import { loadPage } from "@/components/mdx/renderMdx";
import { MdxPage } from "@/components/mdx/MdxPage";

const SLUG = "method";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await loadPage(SLUG);
  return { title: meta.title, description: meta.description };
}

export default async function Page() {
  const { meta, content } = await loadPage(SLUG);
  return <MdxPage meta={meta} pageId={`page:${SLUG}`}>{content}</MdxPage>;
}
