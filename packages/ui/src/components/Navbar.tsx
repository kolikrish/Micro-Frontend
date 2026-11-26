import { Button } from "./Button";

export function Navbar() {
  return (
    <header className="border-b border-neutral-100 bg-white text-neutral-900">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="/"
          className="flex items-center gap-2 text-lg font-light tracking-tight text-neutral-900"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0f3d39] text-xs font-light text-white"
          >
            ↗
          </span>
          <span>payable</span>
        </a>

        <div className="hidden items-center gap-7 text-sm font-light text-neutral-500 sm:flex">
          <a href="/" className="transition hover:text-neutral-900">
            Home
          </a>
          <a href="/about" className="transition hover:text-neutral-900">
            About
          </a>
          <a href="/blog" className="transition hover:text-neutral-900">
            Blog
          </a>
          <a href="/blog/posts" className="transition hover:text-neutral-900">
            Articles
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          <Button href="/blog" variant="primary">
            Free trial <span aria-hidden="true">→</span>
          </Button>
          <Button href="/about" variant="outline">
            Sign in
          </Button>
        </div>
      </nav>
    </header>
  );
}
