import Link from "next/link";

export default function Blog() {
  return (
    <main className="flex-1 bg-white px-6 py-10 sm:px-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        {/* Featured Article Container */}
        <article className="rounded-3xl bg-[#f4f5f4] px-8 py-12 sm:px-16 sm:py-16">
          <div className="mx-auto max-w-2xl font-light">
            <span className="inline-block rounded-full bg-[#d6f59e] px-3 py-1 text-xs font-light text-[#14332a]">
              Accounts payable
            </span>
            <p className="mt-4 text-xs font-light text-neutral-400">
              November 26, 2026
            </p>
            <h1 className="mt-3 text-3xl font-light tracking-tight text-neutral-900 sm:text-5xl sm:leading-[1.15]">
              The Ultimate Guide to Budgeting in 2026
            </h1>

            {/* Clean Editorial Banner */}
            <div className="mt-8 overflow-hidden rounded-2xl bg-gradient-to-b from-[#8dc2f0] via-[#b8daf5] to-[#e4eff8] px-8 pt-10 pb-0">
              <div className="mx-auto flex max-w-md items-end justify-center gap-3">
                <div className="h-24 w-10 rounded-t bg-slate-400/70" />
                <div className="h-36 w-12 rounded-t bg-slate-600/80" />
                <div className="h-44 w-14 rounded-t bg-slate-800/85" />
                <div className="h-32 w-12 rounded-t bg-slate-500/75" />
                <div className="h-28 w-10 rounded-t bg-slate-700/80" />
              </div>
            </div>

            <div className="mt-10 space-y-8 text-neutral-600">
              <section>
                <h2 className="text-xl font-light text-neutral-900">
                  Accounts payable audit
                </h2>
                <p className="mt-3 text-sm leading-7">
                  Budgeting is the cornerstone of financial stability, and modern
                  finance teams need clear visibility into every workflow. Whether
                  you&apos;re looking to save more, spend smarter, or achieve
                  specific financial goals, this guide helps you build an
                  effective plan for the year ahead.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-light text-neutral-900">
                  What You&apos;ll Learn:
                </h2>
                <ul className="mt-4 space-y-4 text-sm leading-7">
                  <li>
                    Why Budgeting Matters More Than Ever: Understand the importance
                    of budgeting in today&apos;s economic climate and how it helps
                    you achieve financial clarity.
                  </li>
                  <li>
                    Steps to Building a Realistic Budget: Learn the step-by-step
                    process for creating a budget that aligns with your goals.
                  </li>
                  <li>
                    Tracking Your Expenses: Discover best practices for monitoring
                    your spending and staying on track throughout the year.
                  </li>
                  <li>
                    Tools and Apps for Budgeting Success: Explore modern tools that
                    simplify expense workflows and help manage money efficiently.
                  </li>
                </ul>
              </section>

              <p className="text-sm leading-7">
                By the end of this guide, you&apos;ll have a clear, actionable plan
                to take control of your finances and make informed decisions with
                confidence.
              </p>

              <div className="pt-2">
                <Link
                  href="/posts"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0f3d39] px-6 py-2.5 text-xs font-light text-white transition hover:bg-[#14504b]"
                >
                  Read all articles <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </article>

        {/* Read Our Next Article */}
        <section className="mt-16">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-light tracking-tight text-neutral-900">
              Read Our Next Article
            </h2>
            <div className="flex items-center gap-2">
              <Link
                href="/posts"
                aria-label="Previous articles"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f3d39] text-xs font-light text-white transition hover:bg-[#14504b]"
              >
                ←
              </Link>
              <Link
                href="/posts"
                aria-label="Next articles"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f3d39] text-xs font-light text-white transition hover:bg-[#14504b]"
              >
                →
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <Link
              href="/posts"
              className="group overflow-hidden rounded-2xl bg-[#f4f5f4] p-5 transition hover:bg-[#eceeed]"
            >
              <div className="h-32 rounded-xl bg-gradient-to-br from-neutral-200 to-neutral-300 p-4">
                <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                  Accounts payable
                </span>
              </div>
              <h3 className="mt-4 text-base font-light text-neutral-900 group-hover:text-[#0f3d39]">
                Streamlining Vendor Approvals
              </h3>
              <p className="mt-1.5 text-xs font-light text-neutral-500">
                Reduce invoice cycle times with automated checks.
              </p>
            </Link>

            <Link
              href="/posts"
              className="group overflow-hidden rounded-2xl bg-[#f4f5f4] p-5 transition hover:bg-[#eceeed]"
            >
              <div className="h-32 rounded-xl bg-gradient-to-br from-stone-200 to-stone-300 p-4">
                <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                  Business growth
                </span>
              </div>
              <h3 className="mt-4 text-base font-light text-neutral-900 group-hover:text-[#0f3d39]">
                Cash Flow Forecasting Basics
              </h3>
              <p className="mt-1.5 text-xs font-light text-neutral-500">
                Plan quarterly runway with real-time spend insights.
              </p>
            </Link>

            <Link
              href="/posts"
              className="group overflow-hidden rounded-2xl bg-[#f4f5f4] p-5 transition hover:bg-[#eceeed]"
            >
              <div className="h-32 rounded-xl bg-gradient-to-br from-zinc-200 to-zinc-300 p-4">
                <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                  Accounts payable
                </span>
              </div>
              <h3 className="mt-4 text-base font-light text-neutral-900 group-hover:text-[#0f3d39]">
                Audit-Ready Expense Policies
              </h3>
              <p className="mt-1.5 text-xs font-light text-neutral-500">
                Keep records clean and compliant year-round.
              </p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
