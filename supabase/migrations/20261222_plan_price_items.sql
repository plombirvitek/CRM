-- План продаж: сотрудники без доступа к прайсу (менеджеры, бухгалтер) видят в плане препараты из прайса, которых нет в каталоге.
-- Отдаёт только название, форму, группу, происхождение и действующее вещество. Цены не отдаёт: они по-прежнему закрыты (d_price_sel).
create or replace function public.plan_price_items(y text)
returns jsonb language sql stable security definer set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'k', i->'k', 'keys', i->'keys', 'name', i->'name', 'nm', i->'nm', 'grp', i->'grp', 'org', i->'org', 'ai', i->'ai')) order by n), '[]'::jsonb)
  from docs d, jsonb_array_elements(d.data->'items') with ordinality as t(i, n)
  where d.coll = 'price' and d.id = y and my_old_uid() is not null
$$;
revoke execute on function public.plan_price_items(text) from public, anon;
grant execute on function public.plan_price_items(text) to authenticated;
