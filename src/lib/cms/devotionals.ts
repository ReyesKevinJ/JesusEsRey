import { createClient } from "@/lib/supabase/server";

export type DevotionalRow = {
  id: string;
  title: string;
  slug: string;
  bible_reference: string | null;
  body: string;
  prayer: string | null;
  image_url: string | null;
  tags: string[];
  status: string;
  author_name: string | null;
  scheduled_for: string | null;
  published_at: string | null;
  created_at: string;
};

const selectCols = "id,title,slug,bible_reference,body,prayer,image_url,tags,status,author_name,scheduled_for,published_at,created_at";

export async function getPublishedDevotionals(limit = 30): Promise<DevotionalRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("devotionals")
      .select(selectCols)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data as DevotionalRow[];
  } catch {
    return [];
  }
}

export async function getPublishedDevotionalBySlug(slug: string): Promise<DevotionalRow | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("devotionals")
      .select(selectCols)
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return null;
    return data as DevotionalRow;
  } catch {
    return null;
  }
}
