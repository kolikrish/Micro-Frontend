import Link from "next/link";

export default function About() {
  return (
    <main className="flex-1 bg-gradient-to-br from-sky-50 via-white to-indigo-50 px-6 py-16 sm:px-10">
      <section className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-sky-100 bg-white/85 p-8 shadow-xl shadow-slate-900/5 backdrop-blur sm:p-12">
        <div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-sky-100/80 blur-2xl" />
        <div className="relative">
        <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-sky-700"><span className="h-2 w-2 rounded-full bg-sky-500" />A little about us</span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">About Us</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">This page belongs to Main App, the home for everything we’re building.</p>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-full border border-sky-200 px-5 py-2.5 font-semibold text-sky-800 transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">← Back home</Link>
        <p className="mt-8 border-t border-sky-100 pt-5 text-sm text-slate-500">Made to bring our work together.</p>
        </div>
      </section>
    </main>
  );
}
