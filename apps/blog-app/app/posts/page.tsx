import Link from "next/link";

const posts = [
  {
    tag: "Accounts payable",
    date: "November 26, 2026",
    title: "The Ultimate Guide to Budgeting in 2026",
    excerpt:
      "Build a realistic budget, track expenses clearly, and prepare your team for the year ahead.",
  },
  {
    tag: "Business growth",
    date: "November 18, 2026",
    title: "Cash Flow Forecasting for Growing Teams",
    excerpt:
      "Simple weekly habits that keep runway predictable and spending transparent.",
  },
  {
    tag: "Accounts payable",
    date: "November 10, 2026",
    title: "How to Prepare for an Accounts Payable Audit",
    excerpt:
      "Organize approvals, invoices, and documentation before audit season arrives.",
  },
];

export default function Posts() {
  return (
    <main className="flex-1 bg-white px-6 py-10 sm:px-10 sm:py-14">
      <div className="mx-auto max-w-5xl font-light">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#d6f59e] px-3 py-1 text-xs font-light text-[#14332a]">
              Blog zone
            </span>
            <h1 className="mt-3 text-3xl font-light tracking-tight text-neutral-900 sm:text-4xl">
              All Blog Posts
            </h1>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2 text-xs font-light text-neutral-800 transition hover:bg-neutral-50"
          >
            ← Back to blog
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.title}
              className="flex flex-col justify-between rounded-2xl bg-[#f4f5f4] p-6"
            >
              <div>
                <span className="inline-block rounded-full bg-[#d6f59e] px-2.5 py-0.5 text-[11px] font-light text-[#14332a]">
                  {post.tag}
                </span>
                <p className="mt-3 text-xs font-light text-neutral-400">
                  {post.date}
                </p>
                <h2 className="mt-2 text-lg font-light text-neutral-900">
                  {post.title}
                </h2>
                <p className="mt-3 text-xs font-light leading-6 text-neutral-600">
                  {post.excerpt}
                </p>
              </div>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-light text-[#0f3d39] hover:underline"
              >
                Read article <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
