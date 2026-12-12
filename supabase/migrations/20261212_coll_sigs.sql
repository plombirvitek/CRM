-- Подписи нескольких коллекций одним запросом: число документов и время последней правки.
-- CRM опрашивает её раз в 20 секунд вместо отдельного запроса на каждую коллекцию.
-- security invoker: работают обычные правила доступа (RLS) таблицы docs.
create or replace function public.coll_sigs(p text[])
returns table(coll text, n bigint, t timestamptz)
language sql stable security invoker set search_path = public
as $$
  select d.coll, count(*), max(d.updated_at) from docs d where d.coll = any(p) group by d.coll
$$;
grant execute on function public.coll_sigs(text[]) to authenticated;
revoke execute on function public.coll_sigs(text[]) from anon;
