import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_STOCK_STATUS_SETTINGS,
  saveStockStatusSettings,
  useSiteSettings,
  type StockStatusSettings as StockStatusValues,
} from "@/lib/site-settings";

const COPY = {
  en: {
    title: "Storefront stock status",
    description:
      "Customize the stock labels shown to shoppers. Inventory quantities remain unchanged and continue to control purchasing.",
    inStock: "In-stock label",
    outOfStock: "Out-of-stock label",
    english: "English",
    arabic: "Arabic",
    displayMode: "Stock display mode",
    statusLabel: "Status labels only",
    exactCount: "Show exact stock count",
    save: "Save stock labels",
    saving: "Saving…",
    saved: "Stock status settings saved",
    error: "Could not save stock status settings.",
    required: "Enter all four stock labels.",
  },
  ar: {
    title: "حالة المخزون في المتجر",
    description:
      "تخصيص تسميات المخزون الظاهرة للمتسوقين. تظل الكميات الفعلية كما هي وتستمر في التحكم بإمكانية الشراء.",
    inStock: "تسمية توفر المنتج",
    outOfStock: "تسمية نفاد المنتج",
    english: "الإنجليزية",
    arabic: "العربية",
    displayMode: "طريقة عرض المخزون",
    statusLabel: "عرض الحالة فقط",
    exactCount: "عرض العدد الفعلي للمخزون",
    save: "حفظ تسميات المخزون",
    saving: "جارٍ الحفظ…",
    saved: "تم حفظ إعدادات حالة المخزون",
    error: "تعذّر حفظ إعدادات حالة المخزون.",
    required: "أدخلي التسميات الأربع لحالة المخزون.",
  },
} as const;

export function StockStatusSettings({ isArabic }: { isArabic: boolean }) {
  const text = COPY[isArabic ? "ar" : "en"];
  const { settings, reload } = useSiteSettings();
  const [values, setValues] = useState<StockStatusValues>(DEFAULT_STOCK_STATUS_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setValues({
      stock_in_label_en: settings.stock_in_label_en,
      stock_in_label_ar: settings.stock_in_label_ar,
      stock_out_label_en: settings.stock_out_label_en,
      stock_out_label_ar: settings.stock_out_label_ar,
      stock_display_mode: settings.stock_display_mode,
    });
  }, [settings]);

  async function save() {
    if (
      !values.stock_in_label_en.trim() ||
      !values.stock_in_label_ar.trim() ||
      !values.stock_out_label_en.trim() ||
      !values.stock_out_label_ar.trim()
    ) {
      toast.error(text.required);
      return;
    }

    setSaving(true);
    try {
      await saveStockStatusSettings({
        ...values,
        stock_in_label_en: values.stock_in_label_en.trim(),
        stock_in_label_ar: values.stock_in_label_ar.trim(),
        stock_out_label_en: values.stock_out_label_en.trim(),
        stock_out_label_ar: values.stock_out_label_ar.trim(),
      });
      await reload();
      toast.success(text.saved);
    } catch (error) {
      console.error("Could not save stock status settings", error);
      toast.error(error instanceof Error ? error.message : text.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5 border-b pb-6" aria-label={text.title}>
      <header>
        <h3 className="font-serif text-2xl">{text.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{text.description}</p>
      </header>
      {!settings ? (
        <p role="status" className="text-sm text-muted-foreground">
          {text.error}
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2 text-sm">
              <span className="eyebrow">
                {text.inStock} — {text.english}
              </span>
              <input
                value={values.stock_in_label_en}
                maxLength={60}
                disabled={saving}
                onChange={(event) =>
                  setValues((current) => ({ ...current, stock_in_label_en: event.target.value }))
                }
                dir="ltr"
                className="w-full border bg-background px-3 py-2"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span className="eyebrow">
                {text.inStock} — {text.arabic}
              </span>
              <input
                value={values.stock_in_label_ar}
                maxLength={60}
                disabled={saving}
                onChange={(event) =>
                  setValues((current) => ({ ...current, stock_in_label_ar: event.target.value }))
                }
                dir="rtl"
                className="w-full border bg-background px-3 py-2"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span className="eyebrow">
                {text.outOfStock} — {text.english}
              </span>
              <input
                value={values.stock_out_label_en}
                maxLength={60}
                disabled={saving}
                onChange={(event) =>
                  setValues((current) => ({ ...current, stock_out_label_en: event.target.value }))
                }
                dir="ltr"
                className="w-full border bg-background px-3 py-2"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span className="eyebrow">
                {text.outOfStock} — {text.arabic}
              </span>
              <input
                value={values.stock_out_label_ar}
                maxLength={60}
                disabled={saving}
                onChange={(event) =>
                  setValues((current) => ({ ...current, stock_out_label_ar: event.target.value }))
                }
                dir="rtl"
                className="w-full border bg-background px-3 py-2"
              />
            </label>
          </div>
          <label className="block max-w-sm space-y-2 text-sm">
            <span className="eyebrow">{text.displayMode}</span>
            <select
              value={values.stock_display_mode}
              disabled={saving}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  stock_display_mode: event.target.value as StockStatusValues["stock_display_mode"],
                }))
              }
              className="w-full border bg-background px-3 py-2"
            >
              <option value="status_label">{text.statusLabel}</option>
              <option value="exact_count">{text.exactCount}</option>
            </select>
          </label>
          <button type="button" className="btn-lux" disabled={saving} onClick={() => void save()}>
            {saving ? text.saving : text.save}
          </button>
        </>
      )}
    </section>
  );
}
