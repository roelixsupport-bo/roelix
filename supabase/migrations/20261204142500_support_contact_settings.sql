alter table public.site_settings
  add column if not exists support_email text not null default 'roelix.support@gmail.com',
  add column if not exists support_email_visible boolean not null default true,
  add column if not exists support_phone text not null default '',
  add column if not exists support_phone_visible boolean not null default false,
  add column if not exists support_whatsapp text not null default '',
  add column if not exists support_whatsapp_visible boolean not null default false;

notify pgrst, 'reload schema';
