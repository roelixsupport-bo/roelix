import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  saveSupportContacts,
  useSiteSettings,
  type SupportContactSettings as SupportContactValues,
} from "@/lib/site-settings";

const COPY = {
  en: {
    title: "Support contact details",
    description: "Manage the support email, phone and WhatsApp shown in the storefront footer.",
    email: "Support email",
    phone: "Support phone",
    whatsapp: "WhatsApp number",
    emailVisible: "Show email contact",
    phoneVisible: "Show phone contact",
    whatsappVisible: "Show WhatsApp contact",
    save: "Save contact details",
    saving: "Saving…",
    saved: "Support contact details updated",
    loadError: "Could not load current support contact details.",
    error: "Could not save support contact details.",
    invalidEmail: "Enter a valid support email address.",
    missingValue: "Enter a contact value before showing that contact method.",
  },
  ar: {
    title: "بيانات التواصل مع الدعم",
    description: "إدارة بريد الدعم والهاتف وواتساب التي تظهر في تذييل المتجر.",
    email: "بريد الدعم",
    phone: "هاتف الدعم",
    whatsapp: "رقم واتساب",
    emailVisible: "إظهار البريد الإلكتروني",
    phoneVisible: "إظهار الهاتف",
    whatsappVisible: "إظهار واتساب",
    save: "حفظ بيانات التواصل",
    saving: "جارٍ الحفظ…",
    saved: "تم تحديث بيانات التواصل مع الدعم",
    loadError: "تعذّر تحميل بيانات التواصل الحالية.",
    error: "تعذّر حفظ بيانات التواصل.",
    invalidEmail: "أدخلي بريد دعم صالحًا.",
    missingValue: "أدخلي بيانات التواصل قبل تفعيل إظهارها.",
  },
} as const;

const DEFAULT_CONTACTS: SupportContactValues = {
  support_email: "",
  support_email_visible: true,
  support_phone: "",
  support_phone_visible: false,
  support_whatsapp: "",
  support_whatsapp_visible: false,
};

export function SupportContactSettings({ isArabic }: { isArabic: boolean }) {
  const text = COPY[isArabic ? "ar" : "en"];
  const { settings, reload } = useSiteSettings();
  const [values, setValues] = useState<SupportContactValues>(DEFAULT_CONTACTS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setValues({
      support_email: settings.support_email,
      support_email_visible: settings.support_email_visible,
      support_phone: settings.support_phone,
      support_phone_visible: settings.support_phone_visible,
      support_whatsapp: settings.support_whatsapp,
      support_whatsapp_visible: settings.support_whatsapp_visible,
    });
  }, [settings]);

  async function save() {
    if (!settings) {
      toast.error(text.loadError);
      return;
    }
    if (values.support_email_visible) {
      const email = values.support_email.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error(text.invalidEmail);
        return;
      }
    }
    if (
      (values.support_phone_visible && !values.support_phone.trim()) ||
      (values.support_whatsapp_visible && !values.support_whatsapp.trim())
    ) {
      toast.error(text.missingValue);
      return;
    }

    setSaving(true);
    try {
      await saveSupportContacts({
        ...values,
        support_email: values.support_email.trim(),
        support_phone: values.support_phone.trim(),
        support_whatsapp: values.support_whatsapp.trim(),
      });
      await reload();
      toast.success(text.saved);
    } catch (error) {
      console.error("Could not save support contact details", error);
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
          {text.loadError}
        </p>
      ) : (
        <>
          <div className="space-y-4">
            <ContactField
              label={text.email}
              visibleLabel={text.emailVisible}
              type="email"
              value={values.support_email}
              visible={values.support_email_visible}
              disabled={saving}
              onChange={(support_email) => setValues((current) => ({ ...current, support_email }))}
              onVisibilityChange={(support_email_visible) =>
                setValues((current) => ({ ...current, support_email_visible }))
              }
            />
            <ContactField
              label={text.phone}
              visibleLabel={text.phoneVisible}
              type="tel"
              value={values.support_phone}
              visible={values.support_phone_visible}
              disabled={saving}
              onChange={(support_phone) => setValues((current) => ({ ...current, support_phone }))}
              onVisibilityChange={(support_phone_visible) =>
                setValues((current) => ({ ...current, support_phone_visible }))
              }
            />
            <ContactField
              label={text.whatsapp}
              visibleLabel={text.whatsappVisible}
              type="tel"
              value={values.support_whatsapp}
              visible={values.support_whatsapp_visible}
              disabled={saving}
              onChange={(support_whatsapp) =>
                setValues((current) => ({ ...current, support_whatsapp }))
              }
              onVisibilityChange={(support_whatsapp_visible) =>
                setValues((current) => ({ ...current, support_whatsapp_visible }))
              }
            />
          </div>
          <button type="button" className="btn-lux" disabled={saving} onClick={() => void save()}>
            {saving ? text.saving : text.save}
          </button>
        </>
      )}
    </section>
  );
}

function ContactField({
  label,
  visibleLabel,
  type,
  value,
  visible,
  disabled,
  onChange,
  onVisibilityChange,
}: {
  label: string;
  visibleLabel: string;
  type: "email" | "tel";
  value: string;
  visible: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onVisibilityChange: (visible: boolean) => void;
}) {
  return (
    <div className="grid gap-3 border p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <label className="block space-y-2 text-sm">
        <span className="eyebrow">{label}</span>
        <input
          type={type}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          dir="ltr"
          className="w-full border bg-background px-3 py-2 disabled:opacity-50"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={visible}
          disabled={disabled}
          onChange={(event) => onVisibilityChange(event.target.checked)}
          className="accent-[var(--gold)]"
        />
        {visibleLabel}
      </label>
    </div>
  );
}
