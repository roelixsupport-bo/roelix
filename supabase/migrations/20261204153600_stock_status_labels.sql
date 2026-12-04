alter table public.site_settings
  add column if not exists stock_in_label_en text not null default 'In Stock'
    check (length(btrim(stock_in_label_en)) between 1 and 60),
  add column if not exists stock_in_label_ar text not null default 'متوفر'
    check (length(btrim(stock_in_label_ar)) between 1 and 60),
  add column if not exists stock_out_label_en text not null default 'Out of Stock'
    check (length(btrim(stock_out_label_en)) between 1 and 60),
  add column if not exists stock_out_label_ar text not null default 'غير متوفر'
    check (length(btrim(stock_out_label_ar)) between 1 and 60),
  add column if not exists stock_display_mode text not null default 'status_label'
    check (stock_display_mode in ('status_label', 'exact_count'));

notify pgrst, 'reload schema';
