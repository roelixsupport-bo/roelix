import { supabase } from "@/lib/supabase";

export type HeaderNavItem = {
  id: string;
  title: string;
  title_ar: string;
  slug_or_url: string;
  sort_order: number;
  is_active: boolean;
  has_mega_menu: boolean;
};

export type MegaMenuLink = {
  id: string;
  parent_nav_id: string;
  column_type: "quick_links" | "shop_by";
  section_heading: string;
  section_heading_ar: string;
  title: string;
  title_ar: string;
  subtitle: string;
  subtitle_ar: string;
  target_url: string;
  sort_order: number;
  is_active: boolean;
};

export type MegaMenuCard = {
  id: string;
  parent_nav_id: string;
  title: string;
  title_ar: string;
  description: string;
  description_ar: string;
  image_url: string;
  target_url: string;
  linked_product_or_category_id: string | null;
  sort_order: number;
  is_active: boolean;
};

export type HeaderNavigationItem = HeaderNavItem & {
  links: MegaMenuLink[];
  cards: MegaMenuCard[];
};

export type HeaderNavigation = HeaderNavigationItem[];

export async function fetchHeaderNavigation(activeOnly = true): Promise<HeaderNavigation> {
  let itemsQuery = supabase
    .from("header_nav_items")
    .select("id, title, title_ar, slug_or_url, sort_order, is_active, has_mega_menu")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (activeOnly) itemsQuery = itemsQuery.eq("is_active", true);
  const { data: items, error: itemsError } = await itemsQuery;
  if (itemsError) throw itemsError;
  if (!items?.length) return [];

  const ids = items.map((item) => item.id);
  let linksQuery = supabase
    .from("mega_menu_links")
    .select(
      "id, parent_nav_id, column_type, section_heading, section_heading_ar, title, title_ar, subtitle, subtitle_ar, target_url, sort_order, is_active",
    )
    .in("parent_nav_id", ids)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  let cardsQuery = supabase
    .from("mega_menu_cards")
    .select(
      "id, parent_nav_id, title, title_ar, description, description_ar, image_url, target_url, linked_product_or_category_id, sort_order, is_active",
    )
    .in("parent_nav_id", ids)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (activeOnly) {
    linksQuery = linksQuery.eq("is_active", true);
    cardsQuery = cardsQuery.eq("is_active", true);
  }
  const [linksResult, cardsResult] = await Promise.all([linksQuery, cardsQuery]);
  if (linksResult.error) throw linksResult.error;
  if (cardsResult.error) throw cardsResult.error;

  return items.map((item) => ({
    ...item,
    links: linksResult.data?.filter((link) => link.parent_nav_id === item.id) ?? [],
    cards: cardsResult.data?.filter((card) => card.parent_nav_id === item.id) ?? [],
  }));
}

export type HeaderNavDraft = Pick<
  HeaderNavItem,
  "title" | "title_ar" | "slug_or_url" | "has_mega_menu" | "is_active"
>;
export type MegaMenuLinkDraft = Pick<
  MegaMenuLink,
  | "column_type"
  | "section_heading"
  | "section_heading_ar"
  | "title"
  | "title_ar"
  | "subtitle"
  | "subtitle_ar"
  | "target_url"
  | "is_active"
>;
export type MegaMenuCardDraft = Pick<
  MegaMenuCard,
  | "title"
  | "title_ar"
  | "description"
  | "description_ar"
  | "image_url"
  | "target_url"
  | "linked_product_or_category_id"
  | "is_active"
>;

export async function createHeaderNavItem(input: HeaderNavDraft): Promise<void> {
  const { data: lastItem, error: orderError } = await supabase
    .from("header_nav_items")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) throw orderError;
  const { error } = await supabase.from("header_nav_items").insert({
    ...input,
    sort_order: (lastItem?.sort_order ?? -1) + 1,
  });
  if (error) throw error;
}

export async function updateHeaderNavItem(
  id: string,
  changes: Partial<HeaderNavDraft> & { sort_order?: number },
): Promise<void> {
  const { error } = await supabase.from("header_nav_items").update(changes).eq("id", id);
  if (error) throw error;
}

export async function deleteHeaderNavItem(id: string): Promise<void> {
  const { error } = await supabase.from("header_nav_items").delete().eq("id", id);
  if (error) throw error;
}

export async function createMegaMenuLink(
  parentNavId: string,
  input: MegaMenuLinkDraft,
): Promise<void> {
  const { data: lastItem, error: orderError } = await supabase
    .from("mega_menu_links")
    .select("sort_order")
    .eq("parent_nav_id", parentNavId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) throw orderError;
  const { error } = await supabase.from("mega_menu_links").insert({
    ...input,
    parent_nav_id: parentNavId,
    sort_order: (lastItem?.sort_order ?? -1) + 1,
  });
  if (error) throw error;
}

export async function updateMegaMenuLink(
  id: string,
  changes: Partial<MegaMenuLinkDraft> & { sort_order?: number },
): Promise<void> {
  const { error } = await supabase.from("mega_menu_links").update(changes).eq("id", id);
  if (error) throw error;
}

export async function deleteMegaMenuLink(id: string): Promise<void> {
  const { error } = await supabase.from("mega_menu_links").delete().eq("id", id);
  if (error) throw error;
}

export async function createMegaMenuCard(
  parentNavId: string,
  input: MegaMenuCardDraft,
): Promise<void> {
  const { data: lastItem, error: orderError } = await supabase
    .from("mega_menu_cards")
    .select("sort_order")
    .eq("parent_nav_id", parentNavId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (orderError) throw orderError;
  const { error } = await supabase.from("mega_menu_cards").insert({
    ...input,
    parent_nav_id: parentNavId,
    sort_order: (lastItem?.sort_order ?? -1) + 1,
  });
  if (error) throw error;
}

export async function updateMegaMenuCard(
  id: string,
  changes: Partial<MegaMenuCardDraft> & { sort_order?: number },
): Promise<void> {
  const { error } = await supabase.from("mega_menu_cards").update(changes).eq("id", id);
  if (error) throw error;
}

export async function deleteMegaMenuCard(id: string): Promise<void> {
  const { error } = await supabase.from("mega_menu_cards").delete().eq("id", id);
  if (error) throw error;
}

export function isAllowedNavigationUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    return new URL(trimmed).protocol === "https:";
  } catch {
    return false;
  }
}
