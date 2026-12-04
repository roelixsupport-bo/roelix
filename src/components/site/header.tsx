import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu } from "@/components/site/account-menu";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { PromoBanner } from "@/components/site/promo-banner";
import { recordProductInteraction, recordSearchQuery } from "@/lib/local-data";
import { useStore, type Product } from "@/lib/store";
import {
  DEFAULT_STOREFRONT_CONTENT,
  logoDimensionStyles,
  useSiteSettings,
} from "@/lib/site-settings";
import type {
  HeaderNavigation,
  HeaderNavigationItem,
  MegaMenuCard,
  MegaMenuLink,
} from "@/lib/header-navigation";

export function Header({ headerNavigation }: { headerNavigation: HeaderNavigation }) {
  const s = useStore();
  const { settings } = useSiteSettings();
  const storefront = settings?.storefront_content ?? DEFAULT_STOREFRONT_CONTENT;
  const visibleCategories = storefront.categories.filter(
    (category) =>
      category.visible &&
      (!category.parentId ||
        storefront.categories.some((parent) => parent.id === category.parentId && parent.visible)),
  );
  const rootCategories = visibleCategories.filter((category) => category.parentId === null);
  const navigation: HeaderNavigation = headerNavigation.length
    ? headerNavigation
    : rootCategories.map((category, index) => {
        const children = visibleCategories.filter((item) => item.parentId === category.id);
        const products = s.products
          .filter(
            (product) =>
              product.isPublished &&
              [category.name, ...children.map((child) => child.name)].includes(product.category),
          )
          .slice(0, 2);
        const syntheticId = `storefront-${category.id}`;
        const makeLink = (
          id: string,
          title: string,
          url: string,
          column_type: MegaMenuLink["column_type"],
        ): MegaMenuLink => ({
          id,
          parent_nav_id: syntheticId,
          column_type,
          section_heading: "",
          section_heading_ar: "",
          title,
          title_ar: title,
          subtitle: "",
          subtitle_ar: "",
          target_url: url,
          sort_order: 0,
          is_active: true,
        });
        const cards: MegaMenuCard[] = products.map((product, productIndex) => ({
          id: `${syntheticId}-product-${product.id}`,
          parent_nav_id: syntheticId,
          title: product.name,
          title_ar: product.nameAr || product.name,
          description: product.description,
          description_ar: product.description,
          image_url: product.images[0] ?? "",
          target_url: `/product/${product.id}`,
          linked_product_or_category_id: product.id,
          sort_order: productIndex,
          is_active: true,
        }));
        return {
          id: syntheticId,
          title: category.label,
          title_ar: category.label,
          slug_or_url: `/shop?c=${encodeURIComponent(category.name)}`,
          sort_order: index,
          is_active: true,
          has_mega_menu: true,
          links: [
            makeLink(
              `${syntheticId}-all`,
              s.lang === "ar" ? "تسوق الكل" : "Shop All",
              `/shop?c=${encodeURIComponent(category.name)}`,
              "quick_links",
            ),
            makeLink(
              `${syntheticId}-new`,
              s.lang === "ar" ? "وصل حديثاً" : "New Arrivals",
              `/shop?c=${encodeURIComponent(category.name)}`,
              "quick_links",
            ),
            ...children.map((child, childIndex) =>
              makeLink(
                `${syntheticId}-child-${child.id}`,
                child.label,
                `/shop?c=${encodeURIComponent(child.name)}`,
                "shop_by",
              ),
            ),
          ],
          cards,
        };
      });
  const pathname = useLocation({ select: (location) => location.pathname });
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = q.trim();
    if (pathname === "/admin" || query.length < 2) return;
    const timeout = window.setTimeout(() => recordSearchQuery(query), 450);
    return () => window.clearTimeout(timeout);
  }, [pathname, q]);

  const results =
    q.length > 1
      ? s.products
          .filter(
            (p) =>
              p.isPublished &&
              (p.name + p.nameAr + p.category).toLowerCase().includes(q.toLowerCase()),
          )
          .slice(0, 5)
      : [];

  const selectProduct = (product: Product) => {
    if (pathname !== "/admin") {
      recordProductInteraction("product_click", product.id, product.name);
    }
    setQ("");
    nav({ to: "/product/$id", params: { id: product.id } });
  };

  return (
    <header
      style={logoDimensionStyles(settings)}
      className="relative z-40 w-full overflow-x-clip border-b bg-background"
    >
      <div className="relative">
        <PromoBanner visible={storefront.promoBannerVisible} />
        <div className="absolute start-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5 sm:start-6 sm:gap-2">
          <span className="hidden text-[0.62rem] font-semibold text-gold sm:inline">
            {s.lang === "ar" ? "ج.م" : "EGP"}
          </span>
          <span aria-hidden="true" className="hidden text-gold/50 sm:inline">
            ·
          </span>
          <LanguageSwitcher />
        </div>
      </div>

      <div className="bg-background">
        <div
          dir="ltr"
          className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-2 px-3 py-2.5 sm:px-6 md:grid-cols-[1fr_minmax(16rem,30rem)_1fr] md:gap-x-8 md:py-4"
        >
          <button
            type="button"
            className="col-start-1 row-start-1 grid size-9 place-items-center rounded-full text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-muted hover:text-gold hover:shadow-sm active:scale-95 md:hidden"
            onClick={() => setMobile(!mobile)}
            aria-label={mobile ? (s.lang === "ar" ? "إغلاق القائمة" : "Close menu") : "Menu"}
            aria-expanded={mobile}
          >
            {mobile ? <X size={21} /> : <Menu size={21} />}
          </button>

          <Link
            to="/"
            aria-label="ROELIX home"
            className="col-start-2 row-start-1 whitespace-nowrap text-center font-serif text-[clamp(1.25rem,5vw,1.8rem)] font-bold tracking-[0.13em] text-foreground transition-colors hover:text-gold md:col-start-1 md:text-left md:text-[clamp(1.5rem,2.4vw,2rem)] md:tracking-[0.16em]"
          >
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt="ROELIX"
                className="mx-auto h-[var(--logo-mobile-height)] w-[var(--logo-mobile-width)] object-contain md:mx-0 md:h-[var(--logo-desktop-height)] md:w-[var(--logo-desktop-width)]"
              />
            ) : (
              "ROELIX"
            )}
          </Link>

          <SearchField
            value={q}
            onChange={setQ}
            onSelect={selectProduct}
            results={results}
            placeholder={s.t.search}
            lang={s.lang}
            formatPrice={s.fmt}
          />

          <div className="col-start-3 row-start-1 flex items-center justify-self-end">
            <Link
              to="/shop"
              search={{ wish: true }}
              aria-label={s.t.wishlist}
              title={s.t.wishlist}
              className="relative grid size-9 place-items-center rounded-full text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-muted hover:text-gold hover:shadow-sm active:scale-95"
            >
              <Heart size={19} strokeWidth={1.6} />
              {s.wishlist.length > 0 && <Badge n={s.wishlist.length} />}
            </Link>
            <AccountMenu />
            <button
              type="button"
              onClick={() => s.setCartOpen(true)}
              aria-label={s.t.cart}
              title={s.t.cart}
              className="relative grid size-9 place-items-center rounded-full text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-muted hover:text-gold hover:shadow-sm active:scale-95"
            >
              <ShoppingBag size={19} strokeWidth={1.6} />
              {s.count > 0 && <Badge n={s.count} />}
            </button>
          </div>
        </div>

        {storefront.navVisible && (
          <MegaNavigation
            items={navigation}
            language={s.lang}
            mobile={mobile}
            onMobileClose={() => setMobile(false)}
          />
        )}
      </div>
    </header>
  );
}

function SearchField({
  value,
  onChange,
  onSelect,
  results,
  placeholder,
  lang,
  formatPrice,
}: {
  value: string;
  onChange: (value: string) => void;
  onSelect: (product: Product) => void;
  results: Product[];
  placeholder: string;
  lang: "en" | "ar";
  formatPrice: (price: number) => string;
}) {
  return (
    <div className="relative col-span-3 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
      <label className="flex items-center gap-2 border-b border-border px-2 py-2 text-muted-foreground transition-colors focus-within:border-foreground">
        <Search size={19} strokeWidth={1.6} aria-hidden="true" />
        <input
          dir="auto"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
      {results.length > 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-[min(50dvh,24rem)] overflow-y-auto divide-y rounded-sm border bg-popover shadow-lux">
          {results.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelect(product)}
              className="flex w-full items-center gap-3 p-3 text-start transition-colors hover:bg-muted"
            >
              <img src={product.images[0]} alt="" className="h-12 w-10 rounded-sm object-cover" />
              <span dir="auto" className="min-w-0">
                <span className="block truncate font-serif text-sm font-semibold leading-tight text-foreground">
                  {lang === "ar" ? product.nameAr : product.name}
                </span>
                <span className="mt-0.5 block text-xs font-bold text-gold">
                  {formatPrice(product.price)}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MegaNavigation({
  items,
  language,
  mobile,
  onMobileClose,
}: {
  items: HeaderNavigation;
  language: "en" | "ar";
  mobile: boolean;
  onMobileClose: () => void;
}) {
  const store = useStore();
  const pathname = useLocation({ select: (location) => location.pathname });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isArabic = language === "ar";
  const text = {
    quick: isArabic ? "روابط سريعة" : "Quick Links",
    shopBy: isArabic ? "تسوق حسب الخامة" : "Shop By Category / Fabric",
    all: isArabic ? "تسوق الكل" : "Shop All",
  };
  const label = (item: { title: string; title_ar: string }) =>
    (isArabic ? item.title_ar : item.title) || item.title;
  const navLink = (item: HeaderNavigationItem) => (
    <a
      href={item.slug_or_url}
      onClick={onMobileClose}
      dir="auto"
      className="relative block border-b-2 border-transparent py-2 text-foreground/85 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform hover:text-gold hover:after:scale-x-100 group-hover:after:scale-x-100 group-focus-within:after:scale-x-100"
    >
      {label(item)}
    </a>
  );
  const menuContents = (item: HeaderNavigationItem, isMobile = false) => {
    const quickLinks = item.links.filter((link) => link.column_type === "quick_links");
    const shopLinks = item.links.filter((link) => link.column_type === "shop_by");
    const cards = item.cards.slice(0, 2);
    return (
      <>
        <section className={isMobile ? "col-span-2" : undefined}>
          <h3 className="eyebrow mb-4 font-bold text-gold">{text.quick}</h3>
          <ul className="space-y-3">
            {quickLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.target_url}
                  onClick={onMobileClose}
                  dir="auto"
                  className="font-serif text-base font-semibold text-foreground transition-colors hover:text-gold"
                >
                  {(isArabic ? link.title_ar : link.title) || link.title}
                  {link.subtitle && (
                    <span className="mt-1 block font-sans text-xs font-normal text-muted-foreground">
                      {(isArabic ? link.subtitle_ar : link.subtitle) || link.subtitle}
                    </span>
                  )}
                </a>
              </li>
            ))}
            <li>
              <a
                href={item.slug_or_url}
                onClick={onMobileClose}
                className="inline-flex items-center gap-2 border-t pt-3 text-xs font-semibold uppercase tracking-wider text-foreground hover:text-gold"
              >
                {text.all}
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </section>
        <section className={isMobile ? "col-span-2" : undefined}>
          <h3 className="eyebrow mb-4 font-bold text-muted-foreground">
            {(isArabic ? shopLinks[0]?.section_heading_ar : shopLinks[0]?.section_heading) ||
              text.shopBy}
          </h3>
          <ul className="space-y-4">
            {shopLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.target_url}
                  onClick={onMobileClose}
                  dir="auto"
                  className="block font-serif text-base font-semibold text-foreground transition-colors hover:text-gold"
                >
                  {(isArabic ? link.title_ar : link.title) || link.title}
                  {((isArabic ? link.subtitle_ar : link.subtitle) || link.subtitle) && (
                    <span className="mt-1 block truncate font-sans text-xs font-normal text-muted-foreground">
                      {(isArabic ? link.subtitle_ar : link.subtitle) || link.subtitle}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className="col-span-2 grid grid-cols-2 gap-4">
          {cards.map((card) => {
            const product = store.products.find(
              (entry) => entry.id === card.linked_product_or_category_id,
            );
            return (
              <a
                key={card.id}
                href={card.target_url}
                onClick={() => {
                  if (product && pathname !== "/admin")
                    recordProductInteraction("product_click", product.id, product.name);
                  onMobileClose();
                }}
                className="group/card block min-w-0"
              >
                <img
                  src={card.image_url}
                  alt=""
                  loading="lazy"
                  className={`w-full rounded-sm object-cover transition-transform duration-500 group-hover/card:scale-[1.02] ${
                    isMobile ? "aspect-[1.5]" : "aspect-[1.65]"
                  }`}
                />
                <h4 className="mt-3 flex items-center gap-2 font-serif text-base font-semibold text-foreground group-hover/card:text-gold">
                  <span className="truncate">
                    {(isArabic ? card.title_ar : card.title) || card.title}
                  </span>
                  <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
                </h4>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {(isArabic ? card.description_ar : card.description) || card.description}
                </p>
              </a>
            );
          })}
        </section>
      </>
    );
  };

  return (
    <>
      <nav
        aria-label={isArabic ? "التنقل الرئيسي" : "Main navigation"}
        dir={isArabic ? "rtl" : "ltr"}
        className="relative hidden border-t border-border/70 bg-background md:block"
      >
        <ul className="mx-auto flex max-w-7xl items-center justify-center gap-9 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.08em]">
          {items.map((item) => (
            <li key={item.id} className="group shrink-0">
              {navLink(item)}
              {item.has_mega_menu && (
                <div className="pointer-events-none invisible absolute left-1/2 top-full z-50 w-screen -translate-x-1/2 -translate-y-2 border-y border-border bg-background opacity-0 shadow-lux transition-all duration-200 group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <div className="mx-auto grid max-w-7xl grid-cols-4 gap-8 px-8 py-8 text-start normal-case tracking-normal">
                    {menuContents(item)}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {mobile && (
        <nav
          aria-label={isArabic ? "التنقل الرئيسي" : "Main navigation"}
          dir={isArabic ? "rtl" : "ltr"}
          className="border-t bg-background shadow-xl md:hidden"
        >
          <ul className="divide-y px-5">
            {items.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <li key={item.id} className="py-2">
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={item.slug_or_url}
                      onClick={onMobileClose}
                      dir="auto"
                      className="flex-1 py-2 font-serif text-base font-semibold text-foreground"
                    >
                      {label(item)}
                    </a>
                    {item.has_mega_menu && (
                      <button
                        type="button"
                        aria-label={label(item)}
                        aria-expanded={isOpen}
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="grid size-9 place-items-center text-muted-foreground"
                      >
                        <ChevronDown
                          size={18}
                          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                  {isOpen && item.has_mega_menu && (
                    <div className="grid grid-cols-2 gap-6 pb-4 pt-2 text-start">
                      {menuContents(item, true)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.65rem] font-bold text-gold-foreground shadow-sm">
      {n}
    </span>
  );
}
