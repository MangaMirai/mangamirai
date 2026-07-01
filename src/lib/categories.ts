import type { MarketCategory } from "@/lib/supabase/types";

/** Manga-native display labels for the raw category enum. Client-safe (no
 * server imports) so both client components and server queries can use it. */
export const CATEGORY_LABELS: Record<MarketCategory, string> = {
  chapter: "Chapter Theory",
  anime: "Anime Watch",
  rankings: "Rankings",
  characters: "Fan Pulse",
  community: "Community",
};

export const CLOSING_SOON_HOURS = 48;
