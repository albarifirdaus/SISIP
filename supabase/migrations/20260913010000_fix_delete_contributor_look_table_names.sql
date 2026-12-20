-- Fix table names inside public.delete_contributor_look(uuid):
-- public.comootd_saved_items and public.comootd_recently_viewed.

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
  delete from public.comootd_saved_items where target_type = 'look' and target_id = p_look_id;
  delete from public.comootd_recently_viewed where target_type = 'look' and target_id = p_look_id;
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
