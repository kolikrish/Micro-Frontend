import { createBrowserClient } from "@supabase/ssr";
import { requireSupabaseConfig } from "./env";

export const createClient = () => {
  const { url, key } = requireSupabaseConfig();
  return createBrowserClient(url, key);
};
