import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import {
  DEFAULT_LOGO_DESKTOP_SIZE,
  DEFAULT_LOGO_MOBILE_SIZE,
  saveSiteSettings,
  uploadBrandingImage,
  useSiteSettings,
  validateBrandingImage,
  type LogoDimensionSettings,
} from "@/lib/site-settings";

const COPY = {
  en: {
    title: "Store logo and favicon",
    description: "Upload the logo used across the store and the browser/search favicon.",
    logo: "Store logo",
    favicon: "Browser and Google favicon",
    choose: "Choose image",
    save: "Save branding",
    saving: "Saving…",
    saved: "Store branding updated",
    loadError: "Could not load current branding.",
    error: "Could not save store branding.",
    preview: "Current preview",
    logoSizeTitle: "Responsive logo size",
    desktop: "Desktop",
    mobile: "Mobile",
    width: "Width (px)",
    height: "Height (px)",
    invalidSize: "Logo dimensions must be whole numbers within the stated ranges.",
  },
  ar: {
    title: "شعار المتجر وأيقونة الموقع",
    description: "ارفعي الشعار المستخدم في الموقع وأيقونة المتصفح ونتائج البحث.",
    logo: "شعار المتجر",
    favicon: "أيقونة المتصفح وجوجل",
    choose: "اختيار صورة",
    save: "حفظ الهوية البصرية",
    saving: "جارٍ الحفظ…",
    saved: "تم تحديث هوية المتجر",
    loadError: "تعذّر تحميل الهوية البصرية الحالية.",
    error: "تعذّر حفظ هوية المتجر.",
    preview: "معاينة حالية",
    logoSizeTitle: "مقاسات الشعار حسب الشاشة",
    desktop: "الكمبيوتر",
    mobile: "الموبايل",
    width: "العرض (بكسل)",
    height: "الارتفاع (بكسل)",
    invalidSize: "يجب أن تكون مقاسات الشعار أرقامًا صحيحة ضمن الحدود الموضحة.",
  },
} as const;

type SiteBrandingSettingsProps = { isArabic: boolean };
type BrandingKind = "logo" | "favicon";

export function SiteBrandingSettings({ isArabic }: SiteBrandingSettingsProps) {
  const text = COPY[isArabic ? "ar" : "en"];
  const { settings, reload } = useSiteSettings();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoSize, setLogoSize] = useState<LogoDimensionSettings>({
    logo_desktop_width_px: DEFAULT_LOGO_DESKTOP_SIZE.width,
    logo_desktop_height_px: DEFAULT_LOGO_DESKTOP_SIZE.height,
    logo_mobile_width_px: DEFAULT_LOGO_MOBILE_SIZE.width,
    logo_mobile_height_px: DEFAULT_LOGO_MOBILE_SIZE.height,
  });

  useEffect(() => {
    if (!settings) return;
    setLogoSize({
      logo_desktop_width_px: settings.logo_desktop_width_px,
      logo_desktop_height_px: settings.logo_desktop_height_px,
      logo_mobile_width_px: settings.logo_mobile_width_px,
      logo_mobile_height_px: settings.logo_mobile_height_px,
    });
  }, [settings]);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (faviconPreview) URL.revokeObjectURL(faviconPreview);
    };
  }, [logoPreview, faviconPreview]);

  function chooseFile(kind: BrandingKind, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const validationError = validateBrandingImage(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    const preview = URL.createObjectURL(file);
    if (kind === "logo") {
      setLogoPreview(preview);
      setLogoFile(file);
    } else {
      setFaviconPreview(preview);
      setFaviconFile(file);
    }
  }

  async function save() {
    if (!settings) {
      toast.error(text.loadError);
      return;
    }
    if (
      !Number.isInteger(logoSize.logo_desktop_width_px) ||
      logoSize.logo_desktop_width_px < 40 ||
      logoSize.logo_desktop_width_px > 500 ||
      !Number.isInteger(logoSize.logo_desktop_height_px) ||
      logoSize.logo_desktop_height_px < 20 ||
      logoSize.logo_desktop_height_px > 180 ||
      !Number.isInteger(logoSize.logo_mobile_width_px) ||
      logoSize.logo_mobile_width_px < 40 ||
      logoSize.logo_mobile_width_px > 320 ||
      !Number.isInteger(logoSize.logo_mobile_height_px) ||
      logoSize.logo_mobile_height_px < 20 ||
      logoSize.logo_mobile_height_px > 120
    ) {
      toast.error(text.invalidSize);
      return;
    }
    setSaving(true);
    try {
      const [logoUrl, faviconUrl] = await Promise.all([
        logoFile ? uploadBrandingImage(logoFile, "logo") : settings.logo_url,
        faviconFile ? uploadBrandingImage(faviconFile, "favicon") : settings.favicon_url,
      ]);
      await saveSiteSettings({
        logo_url: logoUrl,
        favicon_url: faviconUrl,
        ...logoSize,
      });
      await reload();
      setLogoFile(null);
      setFaviconFile(null);
      setLogoPreview(null);
      setFaviconPreview(null);
      toast.success(text.saved);
    } catch (error) {
      console.error("Could not save store branding", error);
      toast.error(error instanceof Error ? error.message : text.error);
    } finally {
      setSaving(false);
    }
  }

  const logoSrc = logoPreview ?? settings?.logo_url;
  const faviconSrc = faviconPreview ?? settings?.favicon_url;

  return (
    <section className="space-y-5 border-b pb-6" aria-label={text.title}>
      <header>
        <h3 className="font-serif text-2xl">{text.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{text.description}</p>
      </header>
      {!settings ? (
        <p role="status" className="text-sm text-muted-foreground">
          {text.loadError}
        </p>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <BrandingUpload
              label={text.logo}
              previewLabel={text.preview}
              src={logoSrc}
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => chooseFile("logo", event)}
              chooseText={text.choose}
              isArabic={isArabic}
              logo
            />
            <BrandingUpload
              label={text.favicon}
              previewLabel={text.preview}
              src={faviconSrc}
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => chooseFile("favicon", event)}
              chooseText={text.choose}
              isArabic={isArabic}
            />
          </div>
          <fieldset className="space-y-3">
            <legend className="eyebrow">{text.logoSizeTitle}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <LogoSizeFields
                title={text.desktop}
                widthLabel={text.width}
                heightLabel={text.height}
                width={logoSize.logo_desktop_width_px}
                height={logoSize.logo_desktop_height_px}
                minWidth={40}
                maxWidth={500}
                minHeight={20}
                maxHeight={180}
                disabled={saving}
                onWidthChange={(logo_desktop_width_px) =>
                  setLogoSize((current) => ({ ...current, logo_desktop_width_px }))
                }
                onHeightChange={(logo_desktop_height_px) =>
                  setLogoSize((current) => ({ ...current, logo_desktop_height_px }))
                }
              />
              <LogoSizeFields
                title={text.mobile}
                widthLabel={text.width}
                heightLabel={text.height}
                width={logoSize.logo_mobile_width_px}
                height={logoSize.logo_mobile_height_px}
                minWidth={40}
                maxWidth={320}
                minHeight={20}
                maxHeight={120}
                disabled={saving}
                onWidthChange={(logo_mobile_width_px) =>
                  setLogoSize((current) => ({ ...current, logo_mobile_width_px }))
                }
                onHeightChange={(logo_mobile_height_px) =>
                  setLogoSize((current) => ({ ...current, logo_mobile_height_px }))
                }
              />
            </div>
          </fieldset>
          <button type="button" className="btn-lux" disabled={saving} onClick={() => void save()}>
            {saving ? text.saving : text.save}
          </button>
        </>
      )}
    </section>
  );
}

function LogoSizeFields({
  title,
  widthLabel,
  heightLabel,
  width,
  height,
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
  disabled,
  onWidthChange,
  onHeightChange,
}: {
  title: string;
  widthLabel: string;
  heightLabel: string;
  width: number;
  height: number;
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  disabled: boolean;
  onWidthChange: (value: number) => void;
  onHeightChange: (value: number) => void;
}) {
  return (
    <div className="space-y-3 border p-4">
      <h4 className="font-semibold">{title}</h4>
      <label className="block space-y-1 text-sm">
        <span className="eyebrow">{widthLabel}</span>
        <input
          type="number"
          min={minWidth}
          max={maxWidth}
          step={1}
          value={width}
          disabled={disabled}
          onChange={(event) => onWidthChange(Number(event.target.value))}
          className="w-full border bg-background px-3 py-2"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="eyebrow">{heightLabel}</span>
        <input
          type="number"
          min={minHeight}
          max={maxHeight}
          step={1}
          value={height}
          disabled={disabled}
          onChange={(event) => onHeightChange(Number(event.target.value))}
          className="w-full border bg-background px-3 py-2"
        />
      </label>
    </div>
  );
}

function BrandingUpload({
  label,
  previewLabel,
  src,
  accept,
  onChange,
  chooseText,
  isArabic,
  logo = false,
}: {
  label: string;
  previewLabel: string;
  src: string | null | undefined;
  accept: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  chooseText: string;
  isArabic: boolean;
  logo?: boolean;
}) {
  return (
    <label className="block space-y-3 text-sm">
      <span className="eyebrow">{label}</span>
      <span className="flex min-h-24 items-center justify-center border bg-secondary p-4">
        {src ? (
          <img
            src={src}
            alt={previewLabel}
            className={logo ? "max-h-20 max-w-full object-contain" : "size-16 object-contain"}
          />
        ) : (
          <span className="text-muted-foreground">
            {isArabic ? "لم يتم رفع صورة بعد" : "No image uploaded yet"}
          </span>
        )}
      </span>
      <span className="block cursor-pointer border bg-background px-3 py-2 text-center">
        {chooseText}
        <input type="file" accept={accept} onChange={onChange} className="sr-only" />
      </span>
      <span className="block text-xs text-muted-foreground">PNG, JPG, WebP · 5 MB max</span>
    </label>
  );
}
