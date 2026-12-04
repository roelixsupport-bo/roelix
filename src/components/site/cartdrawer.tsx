import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { getMaxOrderQuantity, isSameCartLine, useStore, type CartLine } from "@/lib/store";
import { useSiteSettings } from "@/lib/site-settings";

export function CartDrawer() {
  const s = useStore();
  const { settings } = useSiteSettings();
  if (!s.cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* خلفية معتمة تتيح الإغلاق عند النقر */}
      <div
        className="absolute inset-0 bg-navy/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => s.setCartOpen(false)}
      />

      <aside className="absolute inset-y-0 end-0 flex w-full flex-col border-s border-border bg-background shadow-2xl duration-300 animate-in slide-in-from-right rtl:slide-in-from-left sm:max-w-md">
        {/* رأس السلة */}
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-xl font-bold">{s.t.cart}</h2>
            <span className="text-xs font-sans font-bold bg-amber-500/10 text-gold px-2 py-0.5 rounded-full">
              {s.count}
            </span>
          </div>
          <button
            onClick={() => s.setCartOpen(false)}
            aria-label="Close"
            className="p-1.5 hover:bg-muted rounded-full transition text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        {/* قائمة منتجات السلة */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
          {s.lines.length === 0 && (
            <div className="mt-20 text-center space-y-4">
              <p className="font-serif text-xl text-muted-foreground">{s.t.empty}</p>
              <button
                onClick={() => s.setCartOpen(false)}
                className="text-xs uppercase tracking-widest text-gold underline font-semibold hover:text-foreground transition"
              >
                {s.lang === "ar" ? "تصفح المجموعات" : "Explore Collections"}
              </button>
            </div>
          )}
          {s.lines.map((l) => (
            <CartItem
              // The separator matters: the same product, size and colour can
              // appear twice at different prices, and a plain concatenation
              // would hand React two identical keys.
              key={`${l.id}|${l.size}|${l.color}|${l.unitPrice ?? "list"}`}
              line={l}
              stockDisplayMode={settings?.stock_display_mode ?? "status_label"}
            />
          ))}
        </div>

        {/* أسفل السلة (الإجمالي وزر الشراء) */}
        {s.lines.length > 0 && (
          <div className="space-y-4 border-t border-border bg-muted/20 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {s.lang === "ar"
                ? "تُحدَّد تكلفة الشحن عبر بوستا حسب المحافظة عند إتمام الطلب."
                : "Bosta shipping is calculated by governorate at checkout."}
            </p>

            <div className="flex items-center justify-between pt-1 font-serif text-xl font-bold">
              <span>{s.t.subtotal}</span>
              <span className="text-gold">{s.fmt(s.subtotal)}</span>
            </div>

            <Link
              to="/checkout"
              onClick={() => s.setCartOpen(false)}
              className="flex w-full cursor-pointer items-center justify-center rounded bg-navy px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-navy-foreground shadow-md transition hover:bg-gold hover:text-gold-foreground"
            >
              {s.t.checkout || "CHECKOUT"}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

function CartItem({
  line,
  stockDisplayMode,
}: {
  line: CartLine;
  stockDisplayMode: "status_label" | "exact_count";
}) {
  const s = useStore();
  const otherQuantity = s.lines
    .filter((item) => item.id === line.id && !isSameCartLine(item, line))
    .reduce((total, item) => total + item.qty, 0);

  const maxQuantity = Math.max(0, getMaxOrderQuantity(line.product.stock) - otherQuantity);
  const productName = s.lang === "ar" ? line.product.nameAr : line.product.name;
  const removeLabel = s.lang === "ar" ? `إزالة ${productName} من الحقيبة` : `Remove ${productName}`;
  const sizeLabel = s.lang === "ar" ? "المقاس" : "Size";
  const colourLabel = s.lang === "ar" ? "اللون" : "Colour";

  const warnLimit = () => {
    toast.warning(
      stockDisplayMode === "exact_count"
        ? s.lang === "ar"
          ? `عذراً، الكمية المتاحة في المخزون هي ${line.product.stock} فقط`
          : `Sorry, only ${line.product.stock} units are available in stock`
        : s.lang === "ar"
          ? "عذراً، لا يمكن إضافة كمية أكبر من المتاح لهذا المنتج."
          : "Sorry, you cannot add more than the available quantity for this item.",
    );
  };

  return (
    <div className="flex gap-3 border-b border-border/50 pb-5 last:border-0 last:pb-0">
      <img
        src={line.product.images[0]}
        alt={line.product.name}
        className="h-24 w-20 shrink-0 rounded-sm border border-border object-cover"
      />
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2">
            <p className="min-w-0 break-words font-serif text-sm font-semibold leading-tight text-foreground">
              {productName}
            </p>
            <button
              type="button"
              onClick={() => {
                if (!s.removeLine(line)) return;
                toast(
                  s.lang === "ar"
                    ? `تمت إزالة ${productName} من الحقيبة`
                    : `${productName} removed from your bag`,
                );
              }}
              className="text-muted-foreground hover:text-destructive transition p-1"
              title={removeLabel}
              aria-label={removeLabel}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {[
              line.size ? `${sizeLabel}: ${line.size}` : "",
              line.dimension ?? "",
              line.color ? `${colourLabel}: ${line.color}` : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center border border-border rounded bg-background">
            <button
              className="p-2 transition hover:bg-muted"
              onClick={() => s.setQty(line, line.qty - 1)}
              disabled={line.qty <= 1 || maxQuantity === 0}
              aria-label="Decrease"
            >
              <Minus size={12} />
            </button>
            <input
              type="number"
              min={1}
              max={maxQuantity || 1}
              value={line.qty}
              aria-label="Quantity"
              onChange={(event) => {
                const value = event.currentTarget.valueAsNumber;
                if (!Number.isFinite(value)) return;
                if (value > maxQuantity) warnLimit();
                s.setQty(line, Math.max(1, Math.min(maxQuantity || 1, Math.floor(value))));
              }}
              disabled={maxQuantity === 0}
              className="w-9 bg-transparent text-center text-sm font-bold outline-none disabled:opacity-50"
            />
            <button
              className="p-2 transition hover:bg-muted"
              onClick={() => {
                if (line.qty >= maxQuantity) warnLimit();
                else s.setQty(line, line.qty + 1);
              }}
              disabled={maxQuantity === 0}
              aria-label="Increase"
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-sm font-bold text-foreground">
            {s.fmt((line.unitPrice ?? line.product.price) * line.qty)}
          </span>
        </div>
      </div>
    </div>
  );
}
