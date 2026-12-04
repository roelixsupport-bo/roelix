import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/store";
import { uploadProductImage } from "@/lib/product-images";
import {
  createHeaderNavItem,
  createMegaMenuCard,
  createMegaMenuLink,
  deleteHeaderNavItem,
  deleteMegaMenuCard,
  deleteMegaMenuLink,
  fetchHeaderNavigation,
  isAllowedNavigationUrl,
  updateHeaderNavItem,
  updateMegaMenuCard,
  updateMegaMenuLink,
  type HeaderNavigationItem,
  type HeaderNavDraft,
  type MegaMenuCard,
  type MegaMenuCardDraft,
  type MegaMenuLink,
  type MegaMenuLinkDraft,
} from "@/lib/header-navigation";

type CategoryOption = { id: string; name: string; label: string; imageUrl?: string };

const COPY = {
  en: {
    title: "Navigation & Mega Menu",
    description: "Manage the storefront header links, dropdown content and featured cards.",
    addSection: "Add navigation section",
    section: "Section",
    titleEn: "Title (English)",
    titleAr: "Title (Arabic)",
    url: "Destination URL",
    mega: "Enable mega menu",
    active: "Active",
    inactive: "Inactive",
    save: "Save changes",
    add: "Add section",
    remove: "Delete section",
    deleteSection: "Delete this section and all its menu content?",
    links: "Quick links & shop by category",
    quick: "Quick link",
    shopBy: "Shop by category / fabric",
    headingEn: "Group heading (English)",
    headingAr: "Group heading (Arabic)",
    subtitleEn: "Short description (English)",
    subtitleAr: "Short description (Arabic)",
    addLink: "Add link",
    cards: "Featured promo cards",
    addCard: "Add card",
    cardLimit: "Only two promo cards are shown in the menu.",
    descriptionEn: "Description (English)",
    descriptionAr: "Description (Arabic)",
    image: "Image URL or uploaded image",
    uploadImage: "Upload image",
    linkedCatalog: "Link to catalog item (optional)",
    custom: "Custom URL",
    product: "Product",
    category: "Category",
    noItems: "No navigation sections yet.",
    loading: "Loading navigation…",
    required: "Enter a title in both languages and a valid destination URL.",
    urlError: "Use a secure https:// URL or a local path beginning with /.",
    contentRequired: "Add a title and a valid destination URL.",
    cardRequired: "Add a title, image and a valid destination URL.",
    saved: "Navigation updated",
    added: "Navigation section added",
    deleted: "Navigation section deleted",
    linkSaved: "Menu link saved",
    cardSaved: "Promo card saved",
    removed: "Item deleted",
    error: "Could not complete the navigation action.",
  },
  ar: {
    title: "إدارة قوائم الهيدر",
    description: "إدارة روابط الهيدر والقوائم المنسدلة والبطاقات الترويجية.",
    addSection: "إضافة قسم تنقل",
    section: "القسم",
    titleEn: "العنوان (الإنجليزية)",
    titleAr: "العنوان (العربية)",
    url: "رابط الوجهة",
    mega: "تفعيل القائمة الموسعة",
    active: "نشط",
    inactive: "غير نشط",
    save: "حفظ التعديلات",
    add: "إضافة قسم",
    remove: "حذف القسم",
    deleteSection: "حذف هذا القسم وكل محتويات قائمته؟",
    links: "روابط سريعة والتسوق حسب القسم",
    quick: "رابط سريع",
    shopBy: "التسوق حسب القسم أو الخامة",
    headingEn: "عنوان المجموعة (الإنجليزية)",
    headingAr: "عنوان المجموعة (العربية)",
    subtitleEn: "وصف قصير (الإنجليزية)",
    subtitleAr: "وصف قصير (العربية)",
    addLink: "إضافة رابط",
    cards: "البطاقات الترويجية",
    addCard: "إضافة بطاقة",
    cardLimit: "يظهر في القائمة بطاقتان ترويجيتان فقط.",
    descriptionEn: "الوصف (الإنجليزية)",
    descriptionAr: "الوصف (العربية)",
    image: "رابط الصورة أو صورة مرفوعة",
    uploadImage: "رفع صورة",
    linkedCatalog: "ربط بعنصر من الكتالوج (اختياري)",
    custom: "رابط مخصص",
    product: "منتج",
    category: "قسم",
    noItems: "لا توجد أقسام تنقل بعد.",
    loading: "جارٍ تحميل القوائم…",
    required: "أدخلي العنوان باللغتين ورابط وجهة صالحًا.",
    urlError: "استخدمي رابطًا آمنًا يبدأ بـ https:// أو مسارًا محليًا يبدأ بـ /.",
    contentRequired: "أدخلي عنوانًا ورابط وجهة صالحًا.",
    cardRequired: "أدخلي العنوان والصورة ورابط وجهة صالحًا.",
    saved: "تم تحديث القائمة",
    added: "تمت إضافة قسم التنقل",
    deleted: "تم حذف قسم التنقل",
    linkSaved: "تم حفظ رابط القائمة",
    cardSaved: "تم حفظ البطاقة الترويجية",
    removed: "تم حذف العنصر",
    error: "تعذّر تنفيذ إجراء القائمة.",
  },
} as const;

type Text = (typeof COPY)["en"] | (typeof COPY)["ar"];
const EMPTY_NAV: HeaderNavDraft = {
  title: "",
  title_ar: "",
  slug_or_url: "/shop",
  has_mega_menu: true,
  is_active: true,
};
const EMPTY_LINK: MegaMenuLinkDraft = {
  column_type: "quick_links",
  section_heading: "",
  section_heading_ar: "",
  title: "",
  title_ar: "",
  subtitle: "",
  subtitle_ar: "",
  target_url: "/shop",
  is_active: true,
};
const EMPTY_CARD: MegaMenuCardDraft = {
  title: "",
  title_ar: "",
  description: "",
  description_ar: "",
  image_url: "",
  target_url: "/shop",
  linked_product_or_category_id: null,
  is_active: true,
};

export function HeaderNavigationPanel({
  isArabic,
  products,
  categories,
}: {
  isArabic: boolean;
  products: Product[];
  categories: CategoryOption[];
}) {
  const text = COPY[isArabic ? "ar" : "en"];
  const [items, setItems] = useState<HeaderNavigationItem[]>([]);
  const [draft, setDraft] = useState<HeaderNavDraft>(EMPTY_NAV);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchHeaderNavigation(false));
    } catch (error) {
      console.error("Could not load header navigation", error);
      toast.error(error instanceof Error ? error.message : text.error);
    } finally {
      setLoading(false);
    }
  }, [text.error]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await load();
    } catch (error) {
      console.error("Header navigation action failed", error);
      toast.error(error instanceof Error ? error.message : text.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 space-y-6" aria-label={text.title} dir={isArabic ? "rtl" : "ltr"}>
      <header>
        <h2 className="font-serif text-3xl">{text.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{text.description}</p>
      </header>

      <div className="grid gap-3 border p-4 md:grid-cols-2">
        <NavFields value={draft} text={text} disabled={busy} onChange={setDraft} />
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (
              !draft.title.trim() ||
              !draft.title_ar.trim() ||
              !isAllowedNavigationUrl(draft.slug_or_url)
            ) {
              toast.error(
                !isAllowedNavigationUrl(draft.slug_or_url) ? text.urlError : text.required,
              );
              return;
            }
            void run(async () => {
              await createHeaderNavItem(draft);
              setDraft(EMPTY_NAV);
            }, text.added);
          }}
          className="inline-flex items-center justify-center gap-2 bg-navy px-4 py-2 text-sm text-navy-foreground disabled:opacity-50 md:col-span-2"
        >
          <Plus size={16} aria-hidden="true" />
          {text.add}
        </button>
      </div>

      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          {text.loading}
        </p>
      )}
      {!loading && items.length === 0 && (
        <p className="border p-6 text-muted-foreground">{text.noItems}</p>
      )}
      <div className="space-y-4">
        {items.map((item, index) => (
          <NavigationItemEditor
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            text={text}
            products={products}
            categories={categories}
            disabled={busy}
            onMove={(direction) =>
              void run(async () => {
                const next = [...items];
                const targetIndex = index + direction;
                [next[index], next[targetIndex]] = [next[targetIndex]!, next[index]!];
                await Promise.all(
                  next.map((row, order) => updateHeaderNavItem(row.id, { sort_order: order })),
                );
              }, text.saved)
            }
            onRun={run}
            onReload={load}
          />
        ))}
      </div>
    </section>
  );
}

function NavigationItemEditor({
  item,
  index,
  total,
  text,
  products,
  categories,
  disabled,
  onMove,
  onRun,
  onReload,
}: {
  item: HeaderNavigationItem;
  index: number;
  total: number;
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onMove: (direction: -1 | 1) => void;
  onRun: (action: () => Promise<void>, success: string) => Promise<void>;
  onReload: () => Promise<void>;
}) {
  const [value, setValue] = useState<HeaderNavDraft>({
    title: item.title,
    title_ar: item.title_ar,
    slug_or_url: item.slug_or_url,
    has_mega_menu: item.has_mega_menu,
    is_active: item.is_active,
  });
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setValue({
      title: item.title,
      title_ar: item.title_ar,
      slug_or_url: item.slug_or_url,
      has_mega_menu: item.has_mega_menu,
      is_active: item.is_active,
    });
  }, [item]);

  return (
    <article className="space-y-4 border p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-serif text-xl">{item.title}</h3>
        <div className="flex gap-1">
          <MoveButton
            label={text.section}
            direction="up"
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
          />
          <MoveButton
            label={text.section}
            direction="down"
            disabled={disabled || index === total - 1}
            onClick={() => onMove(1)}
          />
        </div>
      </div>
      <NavFields value={value} text={text} disabled={disabled} onChange={setValue} />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={value.has_mega_menu}
          disabled={disabled}
          onChange={(event) => setValue({ ...value, has_mega_menu: event.target.checked })}
        />
        {text.mega}
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (
              !value.title.trim() ||
              !value.title_ar.trim() ||
              !isAllowedNavigationUrl(value.slug_or_url)
            ) {
              toast.error(
                !isAllowedNavigationUrl(value.slug_or_url) ? text.urlError : text.required,
              );
              return;
            }
            void onRun(() => updateHeaderNavItem(item.id, value), text.saved);
          }}
          className="inline-flex items-center gap-2 border px-3 py-2 text-sm disabled:opacity-50"
        >
          <Save size={16} aria-hidden="true" />
          {text.save}
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={item.is_active}
          disabled={disabled}
          onClick={() =>
            void onRun(
              () => updateHeaderNavItem(item.id, { is_active: !item.is_active }),
              item.is_active ? text.inactive : text.active,
            )
          }
          className="border px-3 py-2 text-sm disabled:opacity-50"
        >
          {item.is_active ? text.active : text.inactive}
        </button>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
          className="border px-3 py-2 text-sm"
        >
          {text.links} ({item.links.length}) · {text.cards} ({item.cards.length})
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (confirm(text.deleteSection))
              void onRun(() => deleteHeaderNavItem(item.id), text.deleted);
          }}
          className="inline-flex items-center gap-2 border px-3 py-2 text-sm text-destructive disabled:opacity-50"
        >
          <Trash2 size={16} aria-hidden="true" />
          {text.remove}
        </button>
      </div>
      {expanded && (
        <MenuContentEditor
          item={item}
          text={text}
          products={products}
          categories={categories}
          disabled={disabled}
          onRun={onRun}
          onReload={onReload}
        />
      )}
    </article>
  );
}

function MenuContentEditor({
  item,
  text,
  products,
  categories,
  disabled,
  onRun,
  onReload,
}: {
  item: HeaderNavigationItem;
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onRun: (action: () => Promise<void>, success: string) => Promise<void>;
  onReload: () => Promise<void>;
}) {
  const [linkDraft, setLinkDraft] = useState<MegaMenuLinkDraft>(EMPTY_LINK);
  const [cardDraft, setCardDraft] = useState<MegaMenuCardDraft>(EMPTY_CARD);

  return (
    <div className="space-y-6 border-t pt-4">
      <section className="space-y-3">
        <h4 className="font-semibold">{text.links}</h4>
        {item.links.map((link, index) => (
          <LinkEditor
            key={link.id}
            link={link}
            index={index}
            links={item.links}
            text={text}
            products={products}
            categories={categories}
            disabled={disabled}
            onRun={onRun}
            onReload={onReload}
          />
        ))}
        <div className="grid gap-2 border p-3 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="eyebrow">
              {text.quick} / {text.shopBy}
            </span>
            <select
              value={linkDraft.column_type}
              onChange={(event) =>
                setLinkDraft({
                  ...linkDraft,
                  column_type: event.target.value as MegaMenuLinkDraft["column_type"],
                })
              }
              className="w-full border bg-background px-3 py-2"
            >
              <option value="quick_links">{text.quick}</option>
              <option value="shop_by">{text.shopBy}</option>
            </select>
          </label>
          <TextInput
            label={text.titleEn}
            value={linkDraft.title}
            disabled={disabled}
            onChange={(title) => setLinkDraft({ ...linkDraft, title })}
          />
          <TextInput
            label={text.titleAr}
            value={linkDraft.title_ar}
            disabled={disabled}
            onChange={(title_ar) => setLinkDraft({ ...linkDraft, title_ar })}
            dir="rtl"
          />
          <TextInput
            label={text.headingEn}
            value={linkDraft.section_heading}
            disabled={disabled}
            onChange={(section_heading) => setLinkDraft({ ...linkDraft, section_heading })}
          />
          <TextInput
            label={text.headingAr}
            value={linkDraft.section_heading_ar}
            disabled={disabled}
            onChange={(section_heading_ar) => setLinkDraft({ ...linkDraft, section_heading_ar })}
            dir="rtl"
          />
          <TextInput
            label={text.subtitleEn}
            value={linkDraft.subtitle}
            disabled={disabled}
            onChange={(subtitle) => setLinkDraft({ ...linkDraft, subtitle })}
          />
          <TextInput
            label={text.subtitleAr}
            value={linkDraft.subtitle_ar}
            disabled={disabled}
            onChange={(subtitle_ar) => setLinkDraft({ ...linkDraft, subtitle_ar })}
            dir="rtl"
          />
          <CatalogDestination
            value={linkDraft.target_url}
            text={text}
            products={products}
            categories={categories}
            disabled={disabled}
            onChange={(target_url) => setLinkDraft({ ...linkDraft, target_url })}
          />
          <TextInput
            label={text.url}
            value={linkDraft.target_url}
            disabled={disabled}
            onChange={(target_url) => setLinkDraft({ ...linkDraft, target_url })}
            dir="ltr"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!linkDraft.title.trim() || !isAllowedNavigationUrl(linkDraft.target_url)) {
                toast.error(
                  !isAllowedNavigationUrl(linkDraft.target_url)
                    ? text.urlError
                    : text.contentRequired,
                );
                return;
              }
              void onRun(async () => {
                await createMegaMenuLink(item.id, linkDraft);
                setLinkDraft(EMPTY_LINK);
              }, text.linkSaved);
            }}
            className="inline-flex items-center justify-center gap-2 border px-3 py-2 text-sm disabled:opacity-50"
          >
            <Plus size={16} aria-hidden="true" />
            {text.addLink}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h4 className="font-semibold">{text.cards}</h4>
        <div className="grid gap-3 md:grid-cols-2">
          {item.cards.map((card, index) => (
            <CardEditor
              key={card.id}
              card={card}
              index={index}
              cards={item.cards}
              text={text}
              products={products}
              categories={categories}
              disabled={disabled}
              onRun={onRun}
              onReload={onReload}
            />
          ))}
        </div>
        <CardFields
          value={cardDraft}
          text={text}
          products={products}
          categories={categories}
          disabled={disabled}
          onChange={setCardDraft}
        />
        <button
          type="button"
          disabled={disabled || item.cards.length >= 2}
          onClick={() => {
            if (
              !cardDraft.title.trim() ||
              !cardDraft.image_url.trim() ||
              !isAllowedNavigationUrl(cardDraft.target_url)
            ) {
              toast.error(
                !isAllowedNavigationUrl(cardDraft.target_url) ? text.urlError : text.cardRequired,
              );
              return;
            }
            void onRun(async () => {
              await createMegaMenuCard(item.id, cardDraft);
              setCardDraft(EMPTY_CARD);
            }, text.cardSaved);
          }}
          className="inline-flex w-full items-center justify-center gap-2 border px-3 py-2 text-sm disabled:opacity-50"
        >
          <Plus size={16} aria-hidden="true" />
          {item.cards.length >= 2 ? text.cardLimit : text.addCard}
        </button>
      </section>
    </div>
  );
}

function LinkEditor({
  link,
  index,
  links,
  text,
  products,
  categories,
  disabled,
  onRun,
}: {
  link: MegaMenuLink;
  index: number;
  links: MegaMenuLink[];
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onRun: (action: () => Promise<void>, success: string) => Promise<void>;
  onReload: () => Promise<void>;
}) {
  const [value, setValue] = useState<MegaMenuLinkDraft>(link);
  useEffect(() => setValue(link), [link]);
  return (
    <div className="grid gap-2 border p-3 md:grid-cols-2">
      <select
        aria-label={text.quick}
        value={value.column_type}
        onChange={(event) =>
          setValue({
            ...value,
            column_type: event.target.value as MegaMenuLinkDraft["column_type"],
          })
        }
        className="border bg-background px-3 py-2 text-sm"
      >
        <option value="quick_links">{text.quick}</option>
        <option value="shop_by">{text.shopBy}</option>
      </select>
      <TextInput
        label={text.titleEn}
        value={value.title}
        disabled={disabled}
        onChange={(title) => setValue({ ...value, title })}
      />
      <TextInput
        label={text.titleAr}
        value={value.title_ar}
        disabled={disabled}
        onChange={(title_ar) => setValue({ ...value, title_ar })}
        dir="rtl"
      />
      <TextInput
        label={text.headingEn}
        value={value.section_heading}
        disabled={disabled}
        onChange={(section_heading) => setValue({ ...value, section_heading })}
      />
      <TextInput
        label={text.headingAr}
        value={value.section_heading_ar}
        disabled={disabled}
        onChange={(section_heading_ar) => setValue({ ...value, section_heading_ar })}
        dir="rtl"
      />
      <TextInput
        label={text.subtitleEn}
        value={value.subtitle}
        disabled={disabled}
        onChange={(subtitle) => setValue({ ...value, subtitle })}
      />
      <TextInput
        label={text.subtitleAr}
        value={value.subtitle_ar}
        disabled={disabled}
        onChange={(subtitle_ar) => setValue({ ...value, subtitle_ar })}
        dir="rtl"
      />
      <CatalogDestination
        value={value.target_url}
        text={text}
        products={products}
        categories={categories}
        disabled={disabled}
        onChange={(target_url) => setValue({ ...value, target_url })}
      />
      <TextInput
        label={text.url}
        value={value.target_url}
        disabled={disabled}
        onChange={(target_url) => setValue({ ...value, target_url })}
        dir="ltr"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (!value.title.trim() || !isAllowedNavigationUrl(value.target_url)) {
              toast.error(
                !isAllowedNavigationUrl(value.target_url) ? text.urlError : text.contentRequired,
              );
              return;
            }
            void onRun(() => updateMegaMenuLink(link.id, value), text.linkSaved);
          }}
          className="border px-3 py-2 text-sm"
        >
          {text.save}
        </button>
        <MoveButton
          label={text.quick}
          direction="up"
          disabled={disabled || index === 0}
          onClick={() => void reorder(links, index, -1, updateMegaMenuLink, onRun, text.saved)}
        />
        <MoveButton
          label={text.quick}
          direction="down"
          disabled={disabled || index === links.length - 1}
          onClick={() => void reorder(links, index, 1, updateMegaMenuLink, onRun, text.saved)}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => void onRun(() => deleteMegaMenuLink(link.id), text.removed)}
          className="border px-3 py-2 text-sm text-destructive"
        >
          {text.remove}
        </button>
      </div>
    </div>
  );
}

function CardEditor({
  card,
  index,
  cards,
  text,
  products,
  categories,
  disabled,
  onRun,
}: {
  card: MegaMenuCard;
  index: number;
  cards: MegaMenuCard[];
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onRun: (action: () => Promise<void>, success: string) => Promise<void>;
  onReload: () => Promise<void>;
}) {
  const [value, setValue] = useState<MegaMenuCardDraft>(card);
  useEffect(() => setValue(card), [card]);
  return (
    <div className="space-y-3 border p-3">
      <CardFields
        value={value}
        text={text}
        products={products}
        categories={categories}
        disabled={disabled}
        onChange={setValue}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (
              !value.title.trim() ||
              !value.image_url.trim() ||
              !isAllowedNavigationUrl(value.target_url)
            ) {
              toast.error(
                !isAllowedNavigationUrl(value.target_url) ? text.urlError : text.cardRequired,
              );
              return;
            }
            void onRun(() => updateMegaMenuCard(card.id, value), text.cardSaved);
          }}
          className="border px-3 py-2 text-sm"
        >
          {text.save}
        </button>
        <MoveButton
          label={text.cards}
          direction="up"
          disabled={disabled || index === 0}
          onClick={() => void reorder(cards, index, -1, updateMegaMenuCard, onRun, text.saved)}
        />
        <MoveButton
          label={text.cards}
          direction="down"
          disabled={disabled || index === cards.length - 1}
          onClick={() => void reorder(cards, index, 1, updateMegaMenuCard, onRun, text.saved)}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => void onRun(() => deleteMegaMenuCard(card.id), text.removed)}
          className="border px-3 py-2 text-sm text-destructive"
        >
          {text.remove}
        </button>
      </div>
    </div>
  );
}

function CatalogDestination({
  value,
  text,
  products,
  categories,
  disabled,
  onChange,
}: {
  value: string;
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onChange: (url: string) => void;
}) {
  const selectedProduct = products.find((product) => value === `/product/${product.id}`);
  const selectedCategory = categories.find(
    (category) => value === `/shop?c=${encodeURIComponent(category.name)}`,
  );
  const selection =
    selectedProduct?.id ?? (selectedCategory ? `category:${selectedCategory.id}` : "");

  return (
    <label className="space-y-1 text-sm">
      <span className="eyebrow">{text.linkedCatalog}</span>
      <select
        value={selection}
        disabled={disabled}
        onChange={(event) => {
          const selected = event.target.value;
          const product = products.find((entry) => entry.id === selected);
          if (product) {
            onChange(`/product/${product.id}`);
            return;
          }
          const category = categories.find((entry) => `category:${entry.id}` === selected);
          onChange(category ? `/shop?c=${encodeURIComponent(category.name)}` : value);
        }}
        className="w-full border bg-background px-3 py-2"
      >
        <option value="">{text.custom}</option>
        <optgroup label={text.product}>
          {products
            .filter((product) => product.isPublished)
            .map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
        </optgroup>
        <optgroup label={text.category}>
          {categories.map((category) => (
            <option key={category.id} value={`category:${category.id}`}>
              {category.label}
            </option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}

function CardFields({
  value,
  text,
  products,
  categories,
  disabled,
  onChange,
}: {
  value: MegaMenuCardDraft;
  text: Text;
  products: Product[];
  categories: CategoryOption[];
  disabled: boolean;
  onChange: (value: MegaMenuCardDraft) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const onCatalogChange = (selected: string) => {
    const product = products.find((entry) => entry.id === selected);
    if (product) {
      onChange({
        ...value,
        linked_product_or_category_id: product.id,
        target_url: `/product/${product.id}`,
        image_url: product.images[0] ?? value.image_url,
        title: value.title || product.name,
        title_ar: value.title_ar || product.nameAr,
        description: value.description || product.description,
      });
      return;
    }
    const category = categories.find((entry) => `category:${entry.id}` === selected);
    if (category) {
      onChange({
        ...value,
        linked_product_or_category_id: `category:${category.id}`,
        target_url: `/shop?c=${encodeURIComponent(category.name)}`,
        image_url: category.imageUrl || value.image_url,
        title: value.title || category.name,
        title_ar: value.title_ar || category.label,
      });
      return;
    }
    onChange({ ...value, linked_product_or_category_id: null });
  };

  return (
    <div className="grid gap-2 md:grid-cols-2">
      <label className="space-y-1 text-sm">
        <span className="eyebrow">{text.linkedCatalog}</span>
        <select
          value={value.linked_product_or_category_id ?? ""}
          disabled={disabled || uploading}
          onChange={(event) => onCatalogChange(event.target.value)}
          className="w-full border bg-background px-3 py-2"
        >
          <option value="">{text.custom}</option>
          <optgroup label={text.product}>
            {products
              .filter((product) => product.isPublished)
              .map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
          </optgroup>
          <optgroup label={text.category}>
            {categories.map((category) => (
              <option key={category.id} value={`category:${category.id}`}>
                {category.label}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <TextInput
        label={text.titleEn}
        value={value.title}
        disabled={disabled || uploading}
        onChange={(title) => onChange({ ...value, title })}
      />
      <TextInput
        label={text.titleAr}
        value={value.title_ar}
        disabled={disabled || uploading}
        onChange={(title_ar) => onChange({ ...value, title_ar })}
        dir="rtl"
      />
      <TextInput
        label={text.descriptionEn}
        value={value.description}
        disabled={disabled || uploading}
        onChange={(description) => onChange({ ...value, description })}
      />
      <TextInput
        label={text.descriptionAr}
        value={value.description_ar}
        disabled={disabled || uploading}
        onChange={(description_ar) => onChange({ ...value, description_ar })}
        dir="rtl"
      />
      <TextInput
        label={text.image}
        value={value.image_url}
        disabled={disabled || uploading}
        onChange={(image_url) => onChange({ ...value, image_url })}
        dir="ltr"
      />
      <TextInput
        label={text.url}
        value={value.target_url}
        disabled={disabled || uploading}
        onChange={(target_url) => onChange({ ...value, target_url })}
        dir="ltr"
      />
      <label className="inline-flex cursor-pointer items-center justify-center gap-2 border px-3 py-2 text-sm hover:border-gold">
        <Upload size={15} aria-hidden="true" />
        {text.uploadImage}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          hidden
          disabled={disabled || uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setUploading(true);
            void uploadProductImage({ file, productId: "mega-menu", index: Date.now() })
              .then((image) => onChange({ ...value, image_url: image.url }))
              .catch((error: unknown) => {
                console.error("Could not upload mega menu image", error);
                toast.error(error instanceof Error ? error.message : text.error);
              })
              .finally(() => setUploading(false));
          }}
        />
      </label>
    </div>
  );
}

function NavFields({
  value,
  text,
  disabled,
  onChange,
}: {
  value: HeaderNavDraft;
  text: Text;
  disabled: boolean;
  onChange: (value: HeaderNavDraft) => void;
}) {
  return (
    <>
      <TextInput
        label={text.titleEn}
        value={value.title}
        disabled={disabled}
        onChange={(title) => onChange({ ...value, title })}
      />
      <TextInput
        label={text.titleAr}
        value={value.title_ar}
        disabled={disabled}
        onChange={(title_ar) => onChange({ ...value, title_ar })}
        dir="rtl"
      />
      <TextInput
        label={text.url}
        value={value.slug_or_url}
        disabled={disabled}
        onChange={(slug_or_url) => onChange({ ...value, slug_or_url })}
        dir="ltr"
      />
    </>
  );
}

function TextInput({
  label,
  value,
  disabled,
  onChange,
  dir,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  dir?: "rtl" | "ltr";
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="eyebrow">{label}</span>
      <input
        dir={dir ?? "auto"}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border bg-background px-3 py-2 disabled:opacity-50"
      />
    </label>
  );
}

function MoveButton({
  label,
  direction,
  disabled,
  onClick,
}: {
  label: string;
  direction: "up" | "down";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "up" ? ChevronUp : ChevronDown;
  return (
    <button
      type="button"
      aria-label={`${label} ${direction}`}
      disabled={disabled}
      onClick={onClick}
      className="border p-2 disabled:opacity-40"
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}

async function reorder<T extends { id: string; sort_order: number }>(
  rows: T[],
  index: number,
  direction: -1 | 1,
  update: (id: string, changes: { sort_order: number }) => Promise<void>,
  onRun: (action: () => Promise<void>, success: string) => Promise<void>,
  success: string,
) {
  const next = [...rows];
  const targetIndex = index + direction;
  [next[index], next[targetIndex]] = [next[targetIndex]!, next[index]!];
  const action = () =>
    Promise.all(next.map((row, order) => update(row.id, { sort_order: order }))).then(
      () => undefined,
    );
  await onRun(action, success);
}
