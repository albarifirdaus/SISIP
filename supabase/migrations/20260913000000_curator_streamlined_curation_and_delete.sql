-- Streamlined Curator Curation:
-- 1. Allow 1 to 5 products per published/curated Look (down from 2 to 5).
-- 2. Add secure permanent deletion RPC public.delete_contributor_look(uuid).

create or replace function public.require_valid_published_look()
returns trigger
language plpgsql
set search_path to ''
as $function$
declare
  v_legacy_count integer;
  v_curation_count integer;
  v_item_count integer;
begin
  if new.status = 'published' then
    select count(*) into v_legacy_count
    from public.look_items as li
    where li.look_id = new.id;

    select count(*) into v_curation_count
    from public.look_curation_items as ci
    where ci.look_id = new.id;

    if v_legacy_count > 0 and v_curation_count > 0 then
      raise exception 'Satu Look hanya dapat memakai satu sumber item.';
    end if;

    v_item_count := case
      when v_legacy_count > 0 then v_legacy_count
      else v_curation_count
    end;

    if v_item_count < 1 or v_item_count > 5 then
      raise exception 'A published look must contain 1 to 5 items.';
    end if;
  end if;

  return new;
end;
$function$;

create or replace function public.prevent_invalid_published_look_curation_items()
returns trigger
language plpgsql
set search_path to ''
as $function$
declare
  v_item_count integer;
begin
  if tg_op in ('UPDATE', 'DELETE') and exists (
      select 1
      from public.looks as l
      where l.id = old.look_id and l.status = 'published'
    ) then
      select count(*) into v_item_count
      from public.look_curation_items as ci
      where ci.look_id = old.look_id;

      if v_item_count < 1 or v_item_count > 5 then
        raise exception 'A published look must contain 1 to 5 items.';
      end if;
  end if;

  if tg_op = 'INSERT' and exists (
      select 1
      from public.looks as l
      where l.id = new.look_id and l.status = 'published'
    ) then
      select count(*) into v_item_count
      from public.look_curation_items as ci
      where ci.look_id = new.look_id;

      if v_item_count < 1 or v_item_count > 5 then
        raise exception 'A published look must contain 1 to 5 items.';
      end if;
  elsif tg_op = 'UPDATE' and new.look_id is distinct from old.look_id and exists (
      select 1
      from public.looks as l
      where l.id = new.look_id and l.status = 'published'
    ) then
      select count(*) into v_item_count
      from public.look_curation_items as ci
      where ci.look_id = new.look_id;

      if v_item_count < 1 or v_item_count > 5 then
        raise exception 'A published look must contain 1 to 5 items.';
      end if;
  end if;

  return null;
end;
$function$;

create or replace function public.save_contributor_look(
  p_look_id uuid,
  p_title text,
  p_excerpt text,
  p_cover_image_path text,
  p_cover_alt_text text,
  p_gender_target text,
  p_style_tags text[],
  p_tone text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor_id uuid := (select auth.uid());
  v_look_id uuid;
  v_creator_id uuid;
  v_existing_status text;
  v_is_new boolean := false;
  v_is_admin boolean := (select private.is_sisip_admin());
  v_title text := pg_catalog.btrim(coalesce(p_title, ''));
  v_excerpt text := nullif(pg_catalog.btrim(coalesce(p_excerpt, '')), '');
  v_cover_image_path text := nullif(pg_catalog.btrim(coalesce(p_cover_image_path, '')), '');
  v_cover_alt_text text := nullif(pg_catalog.btrim(coalesce(p_cover_alt_text, '')), '');
  v_tone text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_tone, '')));
  v_gender_target text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_gender_target, '')));
  v_style_tags text[];
  v_item_count integer;
  v_active_look_limit integer;
  v_active_look_count integer;
  v_slug_base text;
  v_slug text;
begin
  if v_actor_id is null then
    raise exception 'Masuk terlebih dahulu untuk membuat Look.' using errcode = '42501';
  end if;

  if not v_is_admin and not (select private.is_active_comootd_curator()) then
    raise exception 'Akun ini belum memiliki akses Curator aktif.' using errcode = '42501';
  end if;

  if char_length(v_title) not between 1 and 160 then
    raise exception 'Nama Look wajib berisi 1 sampai 160 karakter.';
  end if;

  if v_excerpt is not null and char_length(v_excerpt) > 600 then
    raise exception 'Deskripsi singkat Look maksimal 600 karakter.';
  end if;

  if v_cover_alt_text is not null and char_length(v_cover_alt_text) > 250 then
    raise exception 'Teks alternatif cover maksimal 250 karakter.';
  end if;

  if v_tone not in ('carbon', 'clay', 'mineral', 'olive', 'midnight') then
    raise exception 'Arah visual Look belum sesuai pilihan COMOOTD.';
  end if;

  if v_gender_target not in ('pria', 'wanita', 'unisex') then
    raise exception 'Gender Look harus pria, wanita, atau unisex.';
  end if;

  if coalesce(pg_catalog.cardinality(p_style_tags), 0) > 12 then
    raise exception 'Look maksimal memiliki 12 tag style.';
  end if;

  select coalesce(array_agg(cleaned.tag order by cleaned.position), array[]::text[])
  into v_style_tags
  from (
    select pg_catalog.btrim(supplied.tag) as tag, supplied.position
    from pg_catalog.unnest(coalesce(p_style_tags, array[]::text[])) with ordinality as supplied(tag, position)
    where pg_catalog.btrim(coalesce(supplied.tag, '')) <> ''
  ) as cleaned;

  if coalesce(pg_catalog.cardinality(v_style_tags), 0) < 1
    or not (select private.are_valid_comootd_tags(v_style_tags, 12, 80)) then
    raise exception 'Look memerlukan 1 sampai 12 tag style yang valid.';
  end if;

  if p_items is null or pg_catalog.jsonb_typeof(p_items) <> 'array' then
    raise exception 'Item kurasi Look belum valid.';
  end if;

  select count(*) into v_item_count
  from pg_catalog.jsonb_array_elements(p_items);

  if v_item_count < 1 or v_item_count > 5 then
    raise exception 'Satu Look harus berisi 1 sampai 5 item kurasi.';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_items) as supplied(value)
    where pg_catalog.lower(pg_catalog.btrim(coalesce(supplied.value ->> 'category', ''))) not in (
        'top', 'bottom', 'outerwear', 'dress', 'skirt', 'footwear', 'bag',
        'accessory', 'jewelry', 'headwear', 'hijab', 'innerwear', 'other'
      )
      or char_length(pg_catalog.btrim(coalesce(supplied.value ->> 'name', ''))) not between 1 and 160
      or (
        nullif(pg_catalog.btrim(coalesce(supplied.value ->> 'color_variant', '')), '') is not null
        and char_length(pg_catalog.btrim(supplied.value ->> 'color_variant')) > 80
      )
      or (
        pg_catalog.lower(pg_catalog.btrim(coalesce(supplied.value ->> 'affiliate_url', ''))) !~ E'^https://([a-z0-9-]+\\.)*shopee\\.co\\.id(/|$)'
        and pg_catalog.lower(pg_catalog.btrim(coalesce(supplied.value ->> 'affiliate_url', ''))) !~ E'^https://shope\\.ee(/|$)'
      )
  ) then
    raise exception 'Setiap item memerlukan kategori, nama, dan link produk yang valid.';
  end if;

  if p_look_id is null then
    v_is_new := true;
    v_look_id := gen_random_uuid();
    v_creator_id := v_actor_id;
    v_existing_status := null;
  else
    select l.id, l.creator_id, l.status
    into v_look_id, v_creator_id, v_existing_status
    from public.looks as l
    where l.id = p_look_id
    for update;

    if not found then
      v_is_new := true;
      v_look_id := p_look_id;
      v_creator_id := v_actor_id;
      v_existing_status := null;
    elsif not v_is_admin and v_creator_id <> v_actor_id then
      raise exception 'Look ini bukan milik akun Curator Anda.' using errcode = '42501';
    end if;
  end if;

  if exists (
    select 1 from public.look_items as li where li.look_id = v_look_id
  ) then
    raise exception 'Look legacy harus tetap diedit melalui product library COMOOTD.';
  end if;

  if not v_is_admin
    and (v_is_new or v_existing_status = 'archived') then
    select cp.active_look_limit
    into v_active_look_limit
    from public.curator_profiles as cp
    join private.comootd_account_roles as r on r.user_id = cp.user_id
    where cp.user_id = v_actor_id
      and cp.is_active
      and r.account_role = 'contributor'
    for update of cp;

    if not found then
      raise exception 'Akun Curator tidak aktif.' using errcode = '42501';
    end if;

    select count(*) into v_active_look_count
    from public.looks as l
    where l.creator_id = v_actor_id
      and l.status <> 'archived'
      and l.id <> v_look_id;

    if v_active_look_count >= v_active_look_limit then
      raise exception 'Limit % Look aktif sudah tercapai. Hapus Look lama atau hubungi COMOOTD.', v_active_look_limit;
    end if;
  end if;

  if v_cover_image_path is not null then
    if not v_is_admin and v_cover_image_path !~ (
      '^curators/' || v_actor_id::text || '/looks/' || v_look_id::text || '/'
    ) then
      raise exception 'Cover Look harus diunggah ke folder media Curator Anda.';
    end if;

    if v_is_admin
      and v_cover_image_path !~ '^https://'
      and v_cover_image_path !~ ('^looks/' || v_look_id::text || '/')
      and v_cover_image_path !~ ('^curators/' || v_creator_id::text || '/looks/' || v_look_id::text || '/') then
      raise exception 'Path cover Look belum valid.';
    end if;
  end if;

  if v_is_new then
    v_slug_base := pg_catalog.btrim(
      pg_catalog.regexp_replace(
        pg_catalog.lower(v_title),
        '[^a-z0-9]+',
        '-',
        'g'
      ),
      '-'
    );
    if v_slug_base = '' then
      v_slug_base := 'look';
    end if;
    v_slug := left(v_slug_base, 50) || '-' || substring(v_look_id::text from 1 for 8);

    insert into public.looks (
      id,
      creator_id,
      slug,
      title,
      excerpt,
      cover_image_path,
      cover_alt_text,
      tone,
      gender_target,
      style_tags,
      status,
      published_at
    ) values (
      v_look_id,
      v_creator_id,
      v_slug,
      v_title,
      v_excerpt,
      v_cover_image_path,
      v_cover_alt_text,
      v_tone,
      v_gender_target,
      v_style_tags,
      'draft',
      null
    );
  else
    update public.looks
    set title = v_title,
        excerpt = v_excerpt,
        cover_image_path = v_cover_image_path,
        cover_alt_text = v_cover_alt_text,
        tone = v_tone,
        gender_target = v_gender_target,
        style_tags = v_style_tags
    where id = v_look_id;
  end if;

  delete from public.look_curation_items where look_id = v_look_id;

  insert into public.look_curation_items (
    look_id,
    category,
    name,
    color_variant,
    affiliate_url,
    position
  )
  select
    v_look_id,
    pg_catalog.lower(pg_catalog.btrim(supplied.value ->> 'category')),
    pg_catalog.btrim(supplied.value ->> 'name'),
    nullif(pg_catalog.btrim(coalesce(supplied.value ->> 'color_variant', '')), ''),
    pg_catalog.btrim(supplied.value ->> 'affiliate_url'),
    supplied.position::smallint
  from pg_catalog.jsonb_array_elements(p_items) with ordinality as supplied(value, position)
  order by supplied.position;

  update public.looks
  set status = 'published',
      published_at = coalesce(published_at, now())
  where id = v_look_id;

  return v_look_id;
end;
$function$;

create or replace function public.delete_contributor_look(p_look_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor_id uuid := (select auth.uid());
  v_creator_id uuid;
  v_cover_path text;
  v_is_admin boolean := (select private.is_sisip_admin());
  v_media_paths text[];
begin
  if v_actor_id is null then
    raise exception 'Masuk terlebih dahulu untuk menghapus Look.' using errcode = '42501';
  end if;

  select l.creator_id, l.cover_image_path
  into v_creator_id, v_cover_path
  from public.looks as l
  where l.id = p_look_id
  for update;

  if not found then
    raise exception 'Look tidak ditemukan.';
  end if;

  if not v_is_admin and (
    v_creator_id <> v_actor_id
    or not (select private.is_active_comootd_curator())
  ) then
    raise exception 'Look ini bukan milik akun Curator Anda.' using errcode = '42501';
  end if;

  select array_agg(distinct p) into v_media_paths
  from (
    select v_cover_path as p where v_cover_path is not null and v_cover_path <> '' and v_cover_path !~ '^https?://'
    union all
    select m.image_path as p from public.look_media m where m.look_id = p_look_id and m.image_path is not null and m.image_path <> '' and m.image_path !~ '^https?://'
  ) paths;

  delete from public.new_series_slots where look_id = p_look_id;
  delete from public.article_ctas where look_id = p_look_id;
  delete from public.outfit_request_recommendations where look_id = p_look_id;
  delete from public.comootd_member_saved_items where target_type = 'look' and target_id = p_look_id;
  update public.comootd_style_tags set preview_look_id = null where preview_look_id = p_look_id;
  update public.comootd_storefront_visuals set look_id = null where look_id = p_look_id;

  delete from public.looks where id = p_look_id;

  return jsonb_build_object(
    'look_id', p_look_id,
    'media_paths', coalesce(v_media_paths, array[]::text[])
  );
end;
$function$;

revoke all on function public.delete_contributor_look(uuid) from public, anon, authenticated;
grant execute on function public.delete_contributor_look(uuid) to authenticated;
