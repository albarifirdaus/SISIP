-- Extend daily analytics breakdown in get_my_comootd_analytics and get_admin_comootd_analytics
-- with shares, profile_views, and sessions so the unified single-chart dashboard can plot
-- all statistics together or isolate any selected metric.

create or replace function public.get_my_comootd_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_result jsonb;
begin
  if v_user is null or not ((select private.is_active_comootd_curator()) or (select private.is_sisip_admin())) then
    raise exception 'Dashboard analytics hanya tersedia untuk curator aktif.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'days', v_days,
    'totals', jsonb_build_object(
      'lookViews', count(*) filter (where event_type = 'look_view'),
      'productClicks', count(*) filter (where event_type = 'product_click'),
      'shares', count(*) filter (where event_type in ('look_share', 'product_share')),
      'profileViews', count(*) filter (where event_type = 'curator_profile_view'),
      'uniqueSessions', count(distinct session_id)
    ),
    'daily', coalesce((
      select jsonb_agg(row_to_json(d) order by d.event_day)
      from (
        select
          created_at::date as event_day,
          count(*) filter (where event_type = 'look_view') as views,
          count(*) filter (where event_type = 'product_click') as clicks,
          count(*) filter (where event_type in ('look_share', 'product_share')) as shares,
          count(*) filter (where event_type = 'curator_profile_view') as profile_views,
          count(distinct session_id) as sessions
        from public.comootd_analytics_events
        where owner_id = v_user
          and created_at >= now() - (v_days || ' days')::interval
        group by 1
      ) d
    ), '[]'::jsonb),
    'topLooks', coalesce((
      select jsonb_agg(row_to_json(t) order by t.views desc, t.clicks desc)
      from (
        select
          l.id,
          l.title,
          l.slug,
          count(*) filter (where e.event_type = 'look_view') as views,
          count(*) filter (where e.event_type = 'product_click') as clicks
        from public.looks l
        left join public.comootd_analytics_events e
          on e.target_type = 'look'
          and e.target_id = l.id
          and e.created_at >= now() - (v_days || ' days')::interval
        where l.creator_id = v_user
        group by l.id, l.title, l.slug
        order by views desc, clicks desc
        limit 10
      ) t
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(row_to_json(s) order by s.events desc)
      from (
        select coalesce(nullif(source, ''), 'direct') as source, count(*) as events
        from public.comootd_analytics_events
        where owner_id = v_user
          and created_at >= now() - (v_days || ' days')::interval
        group by 1
        order by 2 desc
        limit 8
      ) s
    ), '[]'::jsonb),
    'mediums', coalesce((
      select jsonb_agg(row_to_json(m) order by m.events desc)
      from (
        select coalesce(nullif(utm_medium, ''), 'tanpa medium') as medium, count(*) as events
        from public.comootd_analytics_events
        where owner_id = v_user
          and created_at >= now() - (v_days || ' days')::interval
        group by 1
        order by 2 desc
        limit 8
      ) m
    ), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(row_to_json(c) order by c.events desc)
      from (
        select utm_campaign as campaign, count(*) as events
        from public.comootd_analytics_events
        where owner_id = v_user
          and created_at >= now() - (v_days || ' days')::interval
          and nullif(utm_campaign, '') is not null
        group by 1
        order by 2 desc
        limit 8
      ) c
    ), '[]'::jsonb)
  ) into v_result
  from public.comootd_analytics_events
  where owner_id = v_user
    and created_at >= now() - (v_days || ' days')::interval;

  return coalesce(v_result, '{}'::jsonb);
end;
$$;

create or replace function public.get_admin_comootd_analytics(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_result jsonb;
begin
  if not (select private.is_sisip_admin()) then
    raise exception 'Akses admin diperlukan.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'days', v_days,
    'totals', jsonb_build_object(
      'pageViews', count(*) filter (where event_type = 'page_view'),
      'lookViews', count(*) filter (where event_type = 'look_view'),
      'productClicks', count(*) filter (where event_type = 'product_click'),
      'shares', count(*) filter (where event_type in ('look_share', 'product_share')),
      'uniqueSessions', count(distinct session_id)
    ),
    'daily', coalesce((
      select jsonb_agg(row_to_json(d) order by d.event_day)
      from (
        select
          created_at::date as event_day,
          count(*) filter (where event_type = 'page_view') as page_views,
          count(*) filter (where event_type = 'look_view') as views,
          count(*) filter (where event_type = 'product_click') as clicks,
          count(*) filter (where event_type in ('look_share', 'product_share')) as shares,
          count(distinct session_id) as sessions
        from public.comootd_analytics_events
        where created_at >= now() - (v_days || ' days')::interval
        group by 1
      ) d
    ), '[]'::jsonb),
    'topCurators', coalesce((
      select jsonb_agg(row_to_json(c) order by c.events desc, c.clicks desc)
      from (
        select
          cp.handle,
          cp.display_name,
          count(e.id) as events,
          count(*) filter (where e.event_type = 'product_click') as clicks
        from public.curator_profiles cp
        left join public.comootd_analytics_events e
          on e.owner_id = cp.user_id
          and e.created_at >= now() - (v_days || ' days')::interval
        where cp.is_active
        group by cp.user_id, cp.handle, cp.display_name
        order by events desc, clicks desc
        limit 10
      ) c
    ), '[]'::jsonb),
    'sources', coalesce((
      select jsonb_agg(row_to_json(s) order by s.events desc)
      from (
        select coalesce(nullif(source, ''), 'direct') as source, count(*) as events
        from public.comootd_analytics_events
        where created_at >= now() - (v_days || ' days')::interval
        group by 1
        order by 2 desc
        limit 10
      ) s
    ), '[]'::jsonb),
    'mediums', coalesce((
      select jsonb_agg(row_to_json(m) order by m.events desc)
      from (
        select coalesce(nullif(utm_medium, ''), 'tanpa medium') as medium, count(*) as events
        from public.comootd_analytics_events
        where created_at >= now() - (v_days || ' days')::interval
        group by 1
        order by 2 desc
        limit 10
      ) m
    ), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(row_to_json(c) order by c.events desc)
      from (
        select utm_campaign as campaign, count(*) as events
        from public.comootd_analytics_events
        where created_at >= now() - (v_days || ' days')::interval
          and nullif(utm_campaign, '') is not null
        group by 1
        order by 2 desc
        limit 10
      ) c
    ), '[]'::jsonb)
  ) into v_result
  from public.comootd_analytics_events
  where created_at >= now() - (v_days || ' days')::interval;

  return coalesce(v_result, '{}'::jsonb);
end;
$$;
