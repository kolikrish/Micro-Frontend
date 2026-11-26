import Link from "next/link";

export default function Posts() {
  return (
    <main className="flex-1 bg-gradient-to-br from-amber-50 via-white to-orange-50 px-6 py-16 sm:px-10">
      <section className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm font-semibold text-orange-700 transition hover:text-orange-900">← Back to blog</Link>
        <div className="relative mt-8 overflow-hidden rounded-3xl border border-orange-100 bg-white/85 p-8 shadow-xl shadow-orange-950/5 sm:p-12">
          <div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-100/70 blur-2xl" />
          <div className="relative">
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-orange-600"><span className="h-2 w-2 rounded-full bg-orange-500" />Browse the collection</span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">All Blog Posts</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">These posts belong to Blog App. New stories and ideas will show up here.</p>
          <div className="mt-8 h-px bg-orange-100" />
          <p className="mt-6 text-sm text-slate-500">A little space for something worth reading.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
