import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50 px-6 py-16 sm:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-[-8rem] h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl" />
      <section className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/90 bg-white/75 shadow-2xl shadow-slate-900/10 backdrop-blur-xl transition-shadow duration-300 hover:shadow-slate-900/15">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-sky-100/80 blur-3xl" />
        <div className="relative px-8 py-12 sm:px-14 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-sky-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-sky-500" />Main App</span>
          <h1 className="mt-7 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">Welcome to Main App<span className="text-sky-600">.</span></h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">This is our main Next.js application. Find your way around from here.</p>
          <div className="mt-10 flex flex-col gap-5 border-t border-slate-100 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Explore</p>
              <nav aria-label="Main navigation" className="mt-3 inline-flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-2">
                <Link href="/" aria-current="page" className="rounded-xl bg-sky-700 px-5 py-2.5 font-semibold text-white shadow-md shadow-sky-700/20 transition duration-200 hover:-translate-y-0.5 hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">Home</Link>
                <Link href="/about" className="rounded-xl px-5 py-2.5 font-semibold text-slate-600 transition hover:bg-white hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">About</Link>
                <a href="/blog" className="rounded-xl px-5 py-2.5 font-semibold text-slate-600 transition hover:bg-white hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600">Blog <span aria-hidden="true">↗</span></a>
              </nav>
            </div>
            <p className="max-w-xs text-sm leading-6 text-slate-500">One place to find the main app and its companion blog.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

