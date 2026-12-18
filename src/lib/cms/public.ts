
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site";

export type SiteSettings = {
  church_name: string;
  tagline: string;
  address: string;
  city: string;
  country: string;
  instagram_url: string;
  whatsapp_channel_url: string;
  contact_email: string | null;
  contact_phone: string | null;
  map_url: string | null;
  timezone: string;
};

export type EventRow = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_type: "recurring" | "special";
  day_of_week: number | null;
  starts_at: string | null;
  ends_at: string | null;
  start_datetime: string | null;
  end_datetime: string | null;
  location: string;
  image_url: string | null;
  is_published: boolean;
  is_featured: boolean;
};

export type AnnouncementRow = {
  id: string;
  title: string;
  slug: string;
  body: string;
  excerpt: string | null;
  image_url: string | null;
  is_urgent: boolean;
  status: string;
  published_at: string | null;
  scheduled_for: string | null;
  created_at: string;
};

export type GalleryRow = {
  id: string;
  title: string | null;
  description: string | null;
  media_type: "image" | "video" | "instagram";
  media_url: string | null;
  thumbnail_url: string | null;
  instagram_url: string | null;
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
  taken_at: string | null;
};

export type DonationSettings = {
  is_enabled: boolean;
  alias: string | null;
  holder_name: string | null;
  bank_name: string | null;
  instructions: string | null;
};

export type PageRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
};

export type PageSectionRow = {
  id: string;
  key: string;
  type: string;
  title: string | null;
  content: Record<string, unknown>;
  sort_order: number;
  is_visible: boolean;
};

export type PublishedPage = { page: PageRow; sections: PageSectionRow[] };

const defaultSettings: SiteSettings = {
  church_name: siteConfig.name,
  tagline: siteConfig.tagline,
  address: siteConfig.location.full,
  city: siteConfig.location.city,
  country: siteConfig.location.country,
  instagram_url: siteConfig.contact.instagram,
  whatsapp_channel_url: siteConfig.contact.whatsappChannel,
  contact_email: siteConfig.contact.email || null,
  contact_phone: siteConfig.contact.phone || null,
  map_url: siteConfig.location.mapsUrl || null,
  timezone: "America/Argentina/Cordoba",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", true).maybeSingle();
    if (error || !data) return defaultSettings;
    return { ...defaultSettings, ...data } as SiteSettings;
  } catch {
    return defaultSettings;
  }
}

export async function getDonationSettings(): Promise<DonationSettings> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("donation_settings").select("*").eq("id", true).maybeSingle();
    if (error || !data) return { is_enabled: false, alias: null, holder_name: null, bank_name: null, instructions: siteConfig.giving.instructions };
    return data as DonationSettings;
  } catch {
    return { is_enabled: false, alias: null, holder_name: null, bank_name: null, instructions: siteConfig.giving.instructions };
  }
}

export async function getPublishedEvents(): Promise<EventRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("events")
      .select("id,title,slug,description,event_type,day_of_week,starts_at,ends_at,start_datetime,end_datetime,location,image_url,is_published,is_featured")
      .eq("is_published", true)
      .order("event_type", { ascending: true })
      .order("day_of_week", { ascending: true })
      .order("start_datetime", { ascending: true });
    if (error || !data) return [];
    return data as EventRow[];
  } catch {
    return [];
  }
}

export async function getPublishedAnnouncements(limit = 20): Promise<AnnouncementRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("announcements")
      .select("id,title,slug,body,excerpt,image_url,is_urgent,status,published_at,scheduled_for,created_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data as AnnouncementRow[];
  } catch {
    return [];
  }
}

export async function getPublishedPage(slug: string): Promise<PublishedPage | null> {
  try {
    const supabase = await createClient();
    const { data: page, error: pageError } = await supabase
      .from("pages")
      .select("id,slug,title,status,seo_title,seo_description,published_at")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (pageError || !page) return null;

    const { data: sections, error: sectionsError } = await supabase
      .from("page_sections")
      .select("id,key,type,title,content,sort_order,is_visible")
      .eq("page_id", page.id)
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    if (sectionsError) return { page: page as PageRow, sections: [] };

    return { page: page as PageRow, sections: (sections ?? []) as PageSectionRow[] };
  } catch {
    return null;
  }
}

export async function generateCmsMetadata(
  slug: string,
  fallbackTitle: string,
  fallbackDescription: string
): Promise<Metadata> {
  const result = await getPublishedPage(slug);
  const title = result?.page.seo_title || result?.page.title || fallbackTitle;
  const description = result?.page.seo_description || fallbackDescription;
  return {
    title,
    description,
    openGraph: { title, description, locale: "es_AR", type: "website" },
  };
}

export async function getPublishedGallery(limit = 24): Promise<GalleryRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("id,title,description,media_type,media_url,thumbnail_url,instagram_url,is_published,is_featured,sort_order,taken_at")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .limit(limit);
    if (error || !data) return [];
    return data as GalleryRow[];
  } catch {
    return [];
  }
}

export function dayName(day: number | null): string {
  const names = ["Domingos", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábados"];
  if (day === null || day < 0 || day > 6) return "";
  return names[day];
}

export function formatTime(time: string | null): string {
  if (!time) return "";
  return time.slice(0, 5);
}
