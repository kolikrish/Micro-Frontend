import Link from "next/link";

export default function About() {
  return (
    <main className="flex-1 bg-white px-6 py-10 sm:px-10 sm:py-14">
      <section className="mx-auto max-w-5xl rounded-3xl bg-[#f4f5f4] px-8 py-12 sm:px-16 sm:py-16">
        <div className="mx-auto max-w-2xl font-light">
          <span className="inline-block rounded-full bg-[#d6f59e] px-3 py-1 text-xs font-light text-[#14332a]">
            About us
          </span>
          <p className="mt-4 text-xs font-light text-neutral-400">
            Main App Zone
          </p>
          <h1 className="mt-3 text-3xl font-light tracking-tight text-neutral-900 sm:text-5xl">
            Designed for Clarity &amp; Scale
          </h1>
          <p className="mt-6 text-sm leading-7 text-neutral-600">
            This page belongs to Main App, the home for everything we&apos;re
            building. Every zone shares one clean visual language while remaining
            independently deployable.
          </p>
          <p className="mt-4 text-sm leading-7 text-neutral-600">
            Navigation between Home and About uses Next.js client-side routing for
            instant transitions, while /blog routes transparently to our companion
            Blog App.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-neutral-200/80 pt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs font-light text-neutral-800 transition hover:bg-neutral-50"
            >
              ← Back home
            </Link>
            <a
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f3d39] px-5 py-2 text-xs font-light text-white transition hover:bg-[#14504b]"
            >
              Visit Blog <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
