import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSupabaseConfig } from "@repo/supabase";
import { createClient } from "@repo/supabase/server";
import { PageLoadingFallback } from "@repo/ui";
import { LoginForm } from "./login-form";

async function LoginContent() {
  const { isConfigured } = getSupabaseConfig();

  if (isConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/batches");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center py-12 px-4 bg-[#FBFBF9] dark:bg-[#121212] transition-colors">
      <LoginForm supabaseConfigured={isConfigured} />
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <LoginContent />
    </Suspense>
  );
}
