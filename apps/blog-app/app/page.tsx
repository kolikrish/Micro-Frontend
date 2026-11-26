import Link from "next/link";

export default function Blog() {
  return (
    <main className="flex-1 bg-gradient-to-br from-amber-50 via-white to-orange-50 px-6 py-16 sm:px-10">
      <section className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-orange-100 bg-white/85 p-8 shadow-xl shadow-orange-950/5 backdrop-blur sm:p-12">
        <div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-100/70 blur-2xl" />
        <div className="relative">
        <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-orange-600"><span className="h-2 w-2 rounded-full bg-orange-500" />The reading room</span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Welcome to Blog App
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
          This is a separate Next.js application, made for thoughtful reads and fresh ideas.
        </p>
        <Link href="/posts" className="mt-8 inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
          Read blog posts <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-8 border-t border-orange-100 pt-5 text-sm text-slate-500">Stories, notes, and ideas worth sharing.</p>
        </div>
      </section>
    </main>
  );
}
