import { Button } from "./Button";

export function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 text-slate-900">
      <h1 className="text-xl font-light">
        My Website
      </h1>

      <div className="flex gap-5 text-sm font-light italic">
        <a href="/" className="hover:text-sky-700">Home</a>
        <a href="/about" className="hover:text-sky-700">About</a>
        <a href="/blog" className="hover:text-orange-600">Blog</a>
      </div>

      <Button>Hello</Button>
    </nav>
  );
}

