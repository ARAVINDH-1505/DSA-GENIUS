import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-bold text-accent-2">404</p>
      <h1 className="mt-2 text-3xl font-extrabold">This page does not exist</h1>
      <p className="mt-3 text-muted">The link may be old, or the lesson may not be added yet.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-xl bg-accent px-4 py-2.5 font-semibold text-on-accent">
          Go home
        </Link>
        <Link href="/search/" className="rounded-xl border border-line px-4 py-2.5 font-semibold">
          Search
        </Link>
      </div>
    </div>
  );
}
