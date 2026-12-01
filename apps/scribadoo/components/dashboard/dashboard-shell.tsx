"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@repo/local-db";
import { useDashboard } from "@/context/dashboard-context";
import { ThemeToggle } from "@repo/ui";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Search,
  CheckSquare,
  CreditCard,
  LogOut,
  ArrowRight,
  ExternalLink,
  Clock,
} from "lucide-react";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useUser();
  const { students, batches } = useDashboard();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { fullName, email, initials } = useMemo(() => {
    const name = profile?.fullName || user?.email?.split("@")[0] || "Tuition Teacher";
    const mail = profile?.email || user?.email || "";
    const inits =
      name
        .split(" ")
        .map((w) => w[0])
        .filter(Boolean)
        .join("")
        .toUpperCase()
        .slice(0, 2) || "TT";
    return { fullName: name, email: mail, initials: inits };
  }, [profile, user]);

  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard");
  const isBatches = pathname.startsWith("/batches");
  const isStudents = pathname.startsWith("/students");
  const isAttendance = pathname.startsWith("/attendance");
  const isFees = pathname.startsWith("/fees");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery("");
    }
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        batches: batches.slice(0, 4),
        students: students.slice(0, 6),
      };
    }
    return {
      batches: batches.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.subject?.toLowerCase().includes(q)
      ),
      students: students.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          s.parent_name?.toLowerCase().includes(q) ||
          s.parent_phone?.includes(q) ||
          s.grade?.toLowerCase().includes(q)
      ),
    };
  }, [batches, students, searchQuery]);

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      active: isDashboard,
      icon: LayoutDashboard,
      badge: null as number | null,
    },
    {
      href: "/batches",
      label: "Batches",
      active: isBatches,
      icon: BookOpen,
      badge: batches.length > 0 ? batches.length : null,
    },
    {
      href: "/attendance",
      label: "Attendance",
      active: isAttendance,
      icon: CheckSquare,
      badge: null as number | null,
    },
    {
      href: "/students",
      label: "Students",
      active: isStudents,
      icon: Users,
      badge: students.length > 0 ? students.length : null,
    },
    {
      href: "/fees",
      label: "Fees",
      active: isFees,
      icon: CreditCard,
      badge: null as number | null,
    },
  ];

  return (
    <div className="min-h-screen flex bg-page text-ink antialiased">
      {/* Sidebar navigation (Donezo style) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 md:w-[74px] lg:w-64 bg-[#F7F9F8] dark:bg-[#101813] border-r border-black/[0.07] dark:border-white/[0.08] flex flex-col justify-between transition-all duration-200 ease-in-out md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col overflow-y-auto">
          <div className="h-16 px-4 md:px-0 lg:px-5 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between md:justify-center lg:justify-between shrink-0">
            <Link href="/dashboard" className="flex items-center gap-2.5 py-1">
              <div className="hidden md:block lg:hidden">
                <Image
                  src="/dark-app-icon.webp"
                  alt="Scribadoo"
                  width={32}
                  height={32}
                  priority
                  className="block dark:hidden h-8 w-8 object-contain rounded-xl"
                />
                <Image
                  src="/light-app-icon.webp"
                  alt="Scribadoo"
                  width={32}
                  height={32}
                  priority
                  className="hidden dark:block h-8 w-8 object-contain rounded-xl"
                />
              </div>

              <div className="block md:hidden lg:block">
                <Image
                  src="/dark-logo.webp"
                  alt="Scribadoo"
                  width={120}
                  height={26}
                  priority
                  style={{ width: "auto" }}
                  className="block dark:hidden h-6 w-auto object-contain"
                />
                <Image
                  src="/light-logo.webp"
                  alt="Scribadoo"
                  width={120}
                  height={26}
                  priority
                  style={{ width: "auto" }}
                  className="hidden dark:block h-6 w-auto object-contain"
                />
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-full text-muted hover:text-ink cursor-pointer"
              aria-label="Close navigation"
            >
              ✕
            </button>
          </div>

          <div className="px-3 md:px-2 lg:px-4 pt-5 pb-2">
            <div className="md:hidden lg:block px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-faint">
              Menu
            </div>

            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    title={item.label}
                    className={`relative flex items-center md:justify-center lg:justify-between gap-2.5 px-3 py-2.5 md:px-0 lg:px-3.5 rounded-xl text-sm transition-colors ${
                      item.active
                        ? "bg-[#E7F5ED] dark:bg-[#173626] text-[#115E3A] dark:text-[#ECF3EE] font-semibold"
                        : "text-muted hover:text-ink hover:bg-[#EAEFEA] dark:hover:bg-[#1A2720] font-medium"
                    }`}
                  >
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-[#157046] dark:bg-[#28A76B]"
                      />
                    )}

                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 md:w-5 md:h-5 lg:w-4 lg:h-4 shrink-0 ${
                          item.active
                            ? "text-[#157046] dark:text-[#63D699]"
                            : "text-muted"
                        }`}
                      />
                      <span className="md:hidden lg:inline truncate">{item.label}</span>
                    </div>

                    {item.badge !== null && (
                      <span
                        className={`md:hidden lg:inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                          item.active
                            ? "bg-[#157046] dark:bg-[#28A76B] text-white"
                            : "bg-[#123D28] dark:bg-[#223B2D] text-white dark:text-[#BCEFD2]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="px-3 md:px-2 lg:px-4 pt-4">
            <div className="md:hidden lg:block px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-faint">
              General
            </div>

            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => window.location.assign("/")}
                className="w-full flex items-center md:justify-center lg:justify-start gap-2.5 px-3 py-2.5 md:px-0 lg:px-3.5 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-[#EAEFEA] dark:hover:bg-[#1A2720] transition-colors cursor-pointer"
                title="Landing page"
              >
                <ExternalLink className="w-4 h-4 md:w-5 md:h-5 lg:w-4 lg:h-4 shrink-0" />
                <span className="md:hidden lg:inline">Home Page</span>
              </button>

              <button
                type="button"
                onClick={() => signOut()}
                className="w-full flex items-center md:justify-center lg:justify-start gap-2.5 px-3 py-2.5 md:px-0 lg:px-3.5 rounded-xl text-sm font-medium text-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4 md:w-5 md:h-5 lg:w-4 lg:h-4 shrink-0" />
                <span className="md:hidden lg:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Dark Emerald Wave Promo / Quick Action Card */}
        <div className="hidden lg:block p-4">
          <div className="forest-wave-card rounded-[20px] p-4 text-white relative overflow-hidden border border-[#1E5C3E]/60">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 120"
              className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
              preserveAspectRatio="none"
            >
              <path
                d="M-10,95 C40,60 95,115 155,70 C190,45 215,55 235,35 L235,130 L-10,130 Z"
                fill="#1D7A4D"
              />
              <path
                d="M-10,108 C55,80 115,120 175,85 C205,68 220,72 235,60 L235,130 L-10,130 Z"
                fill="#2BA368"
                opacity="0.45"
              />
            </svg>

            <div className="relative z-10 flex flex-col gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white/15 border border-white/20 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-[#7AE8AE]" />
              </div>

              <div>
                <div className="text-sm font-heading font-bold leading-snug">
                  Daily Roll Call
                </div>
                <p className="text-[11px] text-emerald-100/75 mt-0.5 leading-relaxed">
                  Local-first workspace saved in your browser IndexedDB.
                </p>
              </div>

              <Link
                href="/attendance"
                className="mt-1 h-8 px-4 rounded-full bg-[#198250] hover:bg-[#1F965D] text-white text-xs font-semibold flex items-center justify-center transition-colors"
              >
                Open Register
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/35 md:hidden"
        />
      )}

      <div className="flex-1 flex flex-col md:pl-[74px] lg:pl-64 min-w-0">
        {/* Top pill header bar */}
        <header className="h-16 shrink-0 bg-surface/95 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.08] px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-20 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden h-9 w-9 shrink-0 rounded-full bg-subtle border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center overflow-hidden cursor-pointer"
              title="Open menu"
              aria-label="Open menu"
            >
              <Image
                src="/dark-app-icon.webp"
                alt="Scribadoo"
                width={36}
                height={36}
                priority
                className="block dark:hidden h-9 w-9 object-contain"
              />
              <Image
                src="/light-app-icon.webp"
                alt="Scribadoo"
                width={36}
                height={36}
                priority
                className="hidden dark:block h-9 w-9 object-contain"
              />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="h-10 flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 rounded-full bg-[#F3F5F4] dark:bg-[#1A2720] hover:bg-[#E7ECE9] dark:hover:bg-[#22332A] text-xs text-muted border border-black/[0.06] dark:border-white/[0.08] transition-colors cursor-pointer w-full max-w-[230px] sm:max-w-none sm:w-80 justify-between"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Search className="w-3.5 h-3.5 text-faint shrink-0" />
                <span className="truncate">Search student or batch...</span>
              </div>
              <kbd className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-surface border border-black/[0.08] dark:border-white/[0.12] text-[11px] font-mono text-muted">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/attendance"
              className="hidden sm:flex w-9 h-9 rounded-full bg-[#F3F5F4] dark:bg-[#1A2720] hover:bg-[#E7ECE9] dark:hover:bg-[#22332A] border border-black/[0.06] dark:border-white/[0.08] text-muted hover:text-[#157046] dark:hover:text-[#63D699] items-center justify-center transition-colors"
              title="Today's Roll Call"
              aria-label="Today's Roll Call"
            >
              <CheckSquare className="w-4 h-4" />
            </Link>

            <ThemeToggle className="!rounded-full !bg-[#F3F5F4] dark:!bg-[#1A2720] hover:!bg-[#E7ECE9] dark:hover:!bg-[#22332A] !border-black/[0.06] dark:!border-white/[0.08] !text-muted hover:!text-ink" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="h-10 w-10 sm:w-auto p-0 sm:pl-1.5 sm:pr-3.5 rounded-full bg-[#F3F5F4] dark:bg-[#1A2720] border border-black/[0.07] dark:border-white/[0.1] hover:border-[#157046]/40 dark:hover:border-[#28A76B]/40 flex items-center justify-center sm:justify-start gap-2.5 shrink-0 transition-colors cursor-pointer"
                title="Account options"
              >
                <div className="w-7 h-7 rounded-full emerald-hero-card text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {initials}
                </div>
                <div className="hidden sm:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-semibold text-ink max-w-[130px] truncate">
                    {fullName}
                  </span>
                  {email && (
                    <span className="text-[10px] text-faint max-w-[130px] truncate">
                      {email}
                    </span>
                  )}
                </div>
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl bg-surface border border-black/[0.08] dark:border-white/[0.12] p-1.5 flex flex-col gap-1 shadow-xl">
                    <div className="px-3 py-2 flex flex-col">
                      <span className="text-xs font-semibold text-ink truncate">
                        {fullName}
                      </span>
                      <span className="text-xs text-muted truncate">
                        {email}
                      </span>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.08] my-0.5" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        window.location.assign("/");
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-subtle transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-muted" />
                      <span>Landing Page</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        signOut();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main page content */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-black/[0.08] dark:border-white/[0.1] px-1.5 py-1 flex items-center justify-around shadow-lg"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const label = item.label === "Attendance" ? "Roll Call" : item.label;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-colors ${
                item.active
                  ? "text-[#157046] dark:text-[#63D699] font-semibold"
                  : "text-muted hover:text-ink"
              }`}
            >
              <div
                className={`p-1.5 rounded-full ${
                  item.active
                    ? item.label === "Attendance"
                      ? "bg-[#157046] dark:bg-[#28A76B] text-white"
                      : "bg-[#E7F5ED] dark:bg-[#173626]"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Quick search modal (Cmd+K) */}
      {searchOpen && (
        <div
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/40 dark:bg-black/70 backdrop-blur-[2px]"
        >
          <div
            className="w-full max-w-lg bg-surface rounded-[20px] border border-black/[0.08] dark:border-white/[0.12] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.06] dark:border-white/[0.08]">
              <Search className="w-4 h-4 text-faint shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Type a student name, parent phone, or batch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-ink placeholder-faint outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-muted hover:text-ink px-2 py-0.5 rounded-full border border-black/[0.08] dark:border-white/[0.1] cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-3">
              {searchResults.batches.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-faint px-2.5 pt-1">
                    Batches ({searchResults.batches.length})
                  </span>
                  {searchResults.batches.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/students?batchId=${b.id}`);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-subtle flex items-center justify-between text-xs transition-colors cursor-pointer"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-ink">{b.name}</span>
                        {b.subject && <span className="text-muted">{b.subject}</span>}
                      </div>
                      <span className="font-mono text-[#157046] dark:text-[#63D699] font-semibold">
                        ₹{Number(b.default_monthly_fee).toLocaleString("en-IN")}/mo
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.students.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-faint px-2.5 pt-1">
                    Students ({searchResults.students.length})
                  </span>
                  {searchResults.students.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/students/${s.id}`);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-subtle flex items-center justify-between text-xs transition-colors cursor-pointer"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-ink">{s.full_name}</span>
                        <span className="text-muted">
                          {s.parent_name ? `${s.parent_name} • ` : ""}
                          {s.parent_phone}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#157046] dark:text-[#63D699]" />
                    </button>
                  ))}
                </div>
              )}

              {searchResults.batches.length === 0 && searchResults.students.length === 0 && (
                <div className="p-6 text-center text-xs text-muted">
                  No matching batches or students found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
