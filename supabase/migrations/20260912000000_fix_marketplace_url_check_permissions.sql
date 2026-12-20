-- Fix: authenticated inserts/updates on products, look_curation_items, and
-- marketplace link tables failed with:
--   "permission denied for function comootd_marketplace_for_url"
-- because table CHECK constraints and the SECURITY INVOKER trigger executed
-- under the caller's role after EXECUTE on private.comootd_marketplace_for_url(text)
-- was revoked from public, anon, and authenticated.
--
-- Solution without exposing private.comootd_marketplace_for_url or elevating privileges:
-- 1. Keep private.comootd_marketplace_for_url(text) revoked from callers.
-- 2. Keep private.set_comootd_affiliate_platform() SECURITY INVOKER and inline the pure regex check.
-- 3. Inline the immutable URL-platform expression in the 4 table CHECK constraints.

create or replace function private.set_comootd_affiliate_platform()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.affiliate_platform := case
    when pg_catalog.lower(pg_catalog.btrim(coalesce(new.affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*shopee\\.co\\.id|shope\\.ee)(/|$)' then 'shopee'
    when pg_catalog.lower(pg_catalog.btrim(coalesce(new.affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*tiktok\\.com)(/|$)' then 'tiktok_shop'
    when pg_catalog.lower(pg_catalog.btrim(coalesce(new.affiliate_url, ''))) ~ E'^https://([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z0-9-]{2,63}(:[0-9]{1,5})?([/?#]|$)' then 'website'
    else null
  end;
  if new.affiliate_platform is null then
    raise exception 'Gunakan link tujuan HTTPS yang valid.';
  end if;
  return new;
end;
$$;

revoke all on function private.set_comootd_affiliate_platform() from public, anon, authenticated;

alter table public.products
  drop constraint if exists products_affiliate_url_marketplace_check;
alter table public.products
  add constraint products_affiliate_url_marketplace_check
    check (
      affiliate_platform = (
        case
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*shopee\\.co\\.id|shope\\.ee)(/|$)' then 'shopee'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*tiktok\\.com)(/|$)' then 'tiktok_shop'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z0-9-]{2,63}(:[0-9]{1,5})?([/?#]|$)' then 'website'
          else null
        end
      )
    );

alter table public.look_curation_items
  drop constraint if exists look_curation_items_affiliate_url_marketplace_check;
alter table public.look_curation_items
  add constraint look_curation_items_affiliate_url_marketplace_check
    check (
      affiliate_platform = (
        case
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*shopee\\.co\\.id|shope\\.ee)(/|$)' then 'shopee'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*tiktok\\.com)(/|$)' then 'tiktok_shop'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z0-9-]{2,63}(:[0-9]{1,5})?([/?#]|$)' then 'website'
          else null
        end
      )
    );

alter table public.product_marketplace_links
  drop constraint if exists product_marketplace_links_url_check;
alter table public.product_marketplace_links
  add constraint product_marketplace_links_url_check
    check (
      marketplace = (
        case
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*shopee\\.co\\.id|shope\\.ee)(/|$)' then 'shopee'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*tiktok\\.com)(/|$)' then 'tiktok_shop'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z0-9-]{2,63}(:[0-9]{1,5})?([/?#]|$)' then 'website'
          else null
        end
      )
    );

alter table public.curator_item_marketplace_links
  drop constraint if exists curator_item_marketplace_links_url_check;
alter table public.curator_item_marketplace_links
  add constraint curator_item_marketplace_links_url_check
    check (
      marketplace = (
        case
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*shopee\\.co\\.id|shope\\.ee)(/|$)' then 'shopee'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://(([a-z0-9-]+\\.)*tiktok\\.com)(/|$)' then 'tiktok_shop'
          when pg_catalog.lower(pg_catalog.btrim(coalesce(affiliate_url, ''))) ~ E'^https://([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z0-9-]{2,63}(:[0-9]{1,5})?([/?#]|$)' then 'website'
          else null
        end
      )
    );
