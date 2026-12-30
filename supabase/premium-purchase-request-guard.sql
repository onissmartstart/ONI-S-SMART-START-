create unique index if not exists premium_purchase_requests_one_open_item
on public.premium_purchase_requests (parent_id, purchase_type, item_code)
where status in ('pending','processing');
