import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;

// Client-side (public, respects RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side (admin, bypasses RLS)
export function getAdminClient() {
  const serviceRoleKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
  return createClient(supabaseUrl, serviceRoleKey);
}

export type Post = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  content: string;
  category: string;
  tags: string[];
  hero_image: string | null;
  draft: boolean;
  pub_date: string | null;
  updated_at: string;
  created_at: string;
};

export type Project = {
  id: string;
  title: string;
  description: string | null;
  hero_image: string | null;
  tags: string[];
  status: string;
  url: string | null;
  repo: string | null;
  sort_order: number;
  created_at: string;
};
