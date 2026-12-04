alter table public.site_settings
  add column if not exists logo_desktop_width_px integer not null default 200
    check (logo_desktop_width_px between 40 and 500),
  add column if not exists logo_desktop_height_px integer not null default 64
    check (logo_desktop_height_px between 20 and 180),
  add column if not exists logo_mobile_width_px integer not null default 136
    check (logo_mobile_width_px between 40 and 320),
  add column if not exists logo_mobile_height_px integer not null default 44
    check (logo_mobile_height_px between 20 and 120);

notify pgrst, 'reload schema';
