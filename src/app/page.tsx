import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Code2, Eye, Lightbulb, Map, RotateCcw } from "lucide-react";
import { groups, plans, siteText } from "@/lib/content";
import { HeroAnimation } from "@/components/home/HeroAnimation";
import { ContinueCard } from "@/components/home/ContinueCard";
import { LevelBadge } from "@/components/ui/LevelBadge";

const FEATURE_ICONS = [Eye, Code2, Brain, Lightbulb, Map, RotateCcw];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-sm text-muted">
              <BookOpen size={14} aria-hidden /> From zero to interview level
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{siteText.hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{siteText.hero.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/start/"
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-on-accent hover:opacity-90"
              >
                Start here <ArrowRight size={18} aria-hidden />
              </Link>
              <Link
                href="/roadmap/"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 font-semibold hover:bg-card-2"
              >
                Pick a study plan
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">{siteText.hero.note}</p>
          </div>
          <HeroAnimation />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4">
        <div className="mt-10">
          <ContinueCard plans={plans} groups={groups} />
        </div>

        {/* Features */}
        <section aria-labelledby="features-title" className="mt-16">
          <h2 id="features-title" className="text-2xl font-bold">
            How this site helps you learn
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {siteText.features.map((f, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length]!;
              return (
                <li key={f.title} className="rounded-2xl border border-line bg-card p-5">
                  <Icon size={22} aria-hidden className="text-accent" />
                  <h3 className="mt-3 font-semibold">{f.title}</h3>
                  <p className="mt-1 text-muted">{f.text}</p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Method */}
        <section aria-labelledby="method-title" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="method-title" className="text-2xl font-bold">
              Think like a genius: ten steps
            </h2>
            <Link href="/method/" className="font-medium text-accent underline underline-offset-2">
              Read the full method
            </Link>
          </div>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {siteText.method.map((m, i) => (
              <li key={m.step} className="rounded-xl border border-line bg-card p-4">
                <span className="text-sm font-bold text-accent-2">Step {i + 1}</span>
                <p className="font-semibold">{m.step}</p>
                <p className="mt-1 text-sm text-muted">{m.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Groups */}
        <section aria-labelledby="groups-title" className="mt-16">
          <h2 id="groups-title" className="text-2xl font-bold">
            What you will learn, in order
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/learn/${g.id}/`}
                  className="group flex h-full gap-4 rounded-2xl border border-line bg-card p-5 hover:border-accent"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card-2 text-lg font-bold">
                    {g.order}
                  </span>
                  <span>
                    <span className="block font-semibold group-hover:text-accent">{g.title}</span>
                    <span className="mt-1 block text-sm text-muted">{g.short}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <span className="text-xs text-muted">{g.topics.length} topics</span>
                      <LevelBadge level={g.topics.at(-1)!.level} prefix="up to" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
