"use client";

import { useEffect } from "react";
import { useUser } from "@repo/local-db";
import { PageLoadingFallback } from "@repo/ui";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const { user, isLoading } = useUser();

  useEffect(() => {
    if (!isLoading && user) {
      window.location.assign("/batches");
    }
  }, [isLoading, user]);

  if (isLoading || user) {
    return <PageLoadingFallback />;
  }

  return (
    <main className="min-h-screen flex items-center justify-center py-12 px-4 bg-[#FBFBF9] dark:bg-[#121212] transition-colors">
      <LoginForm />
    </main>
  );
}
