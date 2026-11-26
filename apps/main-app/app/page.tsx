import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 bg-white px-6 py-10 sm:px-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        {/* Main Editorial Hero Card */}
        <section className="rounded-3xl bg-[#f4f5f4] px-8 py-12 sm:px-16 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <span className="inline-block rounded-full bg-[#d6f59e] px-3 py-1 text-xs font-light text-[#14332a]">
              Main App
            </span>
            <p className="mt-4 text-xs font-light text-neutral-400">
              November 26, 2026
            </p>
            <h1 className="mt-3 text-3xl font-light tracking-tight text-neutral-900 sm:text-5xl sm:leading-[1.15]">
              The Unified Platform for Modern Web Zones
            </h1>

            {/* Clean Architectural Visual Banner */}
            <div className="mt-8 overflow-hidden rounded-2xl bg-gradient-to-br from-[#d9eaf8] via-[#eef5fb] to-[#cfe2f3] p-8">
              <div className="flex items-end justify-between gap-4 border-b border-white/70 pt-8 pb-4">
                <div className="h-24 w-12 rounded-t-lg bg-white/80" />
                <div className="h-36 w-14 rounded-t-lg bg-[#0f3d39]/85" />
                <div className="h-28 w-12 rounded-t-lg bg-white/90" />
                <div className="h-44 w-16 rounded-t-lg bg-[#0f3d39]" />
                <div className="h-32 w-12 rounded-t-lg bg-white/85" />
                <div className="h-20 w-10 rounded-t-lg bg-[#d6f59e]" />
              </div>
              <p className="mt-3 text-xs font-light text-neutral-600">
                Multi-Zone Architecture · Shared UI · Single Domain
              </p>
            </div>

            <div className="mt-10 space-y-6 font-light text-neutral-600">
              <div>
                <h2 className="text-xl font-light text-neutral-900">
                  Built for modular teams
                </h2>
                <p className="mt-3 text-sm leading-7">
                  Main App serves your primary experience on the root domain while
                  seamlessly routing companion zones like Blog App behind a single
                  unified address.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-light text-neutral-900">
                  What&apos;s Inside:
                </h2>
                <ul className="mt-3 space-y-3 text-sm leading-7">
                  <li>
                    Independent Deployments: Ship updates to Main App or Blog App
                    without coupling release cycles.
                  </li>
                  <li>
                    Shared Design System: Consistent light typography, navigation,
                    and actions powered by @repo/ui.
                  </li>
                  <li>
                    Soft &amp; Cross-Zone Routing: Instant client transitions within
                    each app and clean proxy rewrites across zones.
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4">
                <a
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0f3d39] px-6 py-2.5 text-xs font-light text-white transition hover:bg-[#14504b]"
                >
                  Explore Blog Zone <span aria-hidden="true">→</span>
                </a>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-xs font-light text-neutral-800 transition hover:bg-neutral-50"
                >
                  About Main App
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Next Section */}
        <section className="mt-16">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-light tracking-tight text-neutral-900">
              Explore Our Zones
            </h2>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f3d39] text-xs font-light text-white"
              >
                ←
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f3d39] text-xs font-light text-white"
              >
                →
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <Link
              href="/about"
              className="group rounded-2xl bg-[#f4f5f4] p-6 transition hover:bg-[#eceeed]"
            >
              <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                Main zone
              </span>
              <h3 className="mt-4 text-lg font-light text-neutral-900 group-hover:text-[#0f3d39]">
                About Main App
              </h3>
              <p className="mt-2 text-xs font-light leading-6 text-neutral-500">
                Learn how the host zone routes requests across our micro-frontend.
              </p>
            </Link>

            <a
              href="/blog"
              className="group rounded-2xl bg-[#f4f5f4] p-6 transition hover:bg-[#eceeed]"
            >
              <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                Blog zone
              </span>
              <h3 className="mt-4 text-lg font-light text-neutral-900 group-hover:text-[#0f3d39]">
                The Ultimate Guide to Budgeting
              </h3>
              <p className="mt-2 text-xs font-light leading-6 text-neutral-500">
                Visit the companion Blog App zone served seamlessly at /blog.
              </p>
            </a>

            <a
              href="/blog/posts"
              className="group rounded-2xl bg-[#f4f5f4] p-6 transition hover:bg-[#eceeed]"
            >
              <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                Articles
              </span>
              <h3 className="mt-4 text-lg font-light text-neutral-900 group-hover:text-[#0f3d39]">
                Browse All Blog Posts
              </h3>
              <p className="mt-2 text-xs font-light leading-6 text-neutral-500">
                Read the latest financial &amp; engineering stories at /blog/posts.
              </p>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
