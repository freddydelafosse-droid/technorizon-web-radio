-- Optional additive migration. Existing Brain, RLS policies and antenna are untouched.
-- Apply only after explicitly checking the storage quota/backup and approving the pilot.
begin;
create table if not exists public.jaya_world_corpus (
  qid text not null check (qid ~ '^Q[1-9][0-9]{0,14}$'),
  language text not null check (language in ('fr','en','es','de','it','nl','pt','pl','ja')),
  label text not null check (char_length(label) between 1 and 150),
  description text not null check (char_length(description) between 1 and 300),
  snapshot_date date not null,
  search_document tsvector generated always as (
    setweight(to_tsvector('simple'::regconfig, label), 'A') ||
    setweight(to_tsvector('simple'::regconfig, description), 'B')
  ) stored,
  primary key (qid, language)
);
comment on table public.jaya_world_corpus is 'Wikidata CC0 structured labels/descriptions. Source URI https://www.wikidata.org/wiki/{qid}. Not validated editorial facts.';
create index if not exists jaya_world_corpus_search_idx on public.jaya_world_corpus using gin(search_document);
alter table public.jaya_world_corpus enable row level security;
revoke all on table public.jaya_world_corpus from public, anon, authenticated;
grant select,insert,update on table public.jaya_world_corpus to service_role;
create or replace function public.jaya_corpus_search_v1(search_text text, language_code text, result_limit integer default 4)
returns table(qid text, language text, label text, description text, snapshot_date date)
language sql stable security invoker
set search_path = ''
as $func$
  select c.qid, c.language, c.label, c.description, c.snapshot_date
  from public.jaya_world_corpus c
  cross join lateral (select pg_catalog.plainto_tsquery('simple'::regconfig, left(search_text,100)) as query) q
  where char_length(search_text) between 1 and 100
    and language_code in ('fr','en','es','de','it','nl','pt','pl','ja')
    and c.language = language_code
    and c.search_document @@ q.query
  order by (lower(c.label) = lower(search_text)) desc, pg_catalog.ts_rank(c.search_document,q.query) desc, c.qid
  limit greatest(1, least(coalesce(result_limit,4),5))
$func$;
revoke all on function public.jaya_corpus_search_v1(text,text,integer) from public, anon, authenticated;
grant execute on function public.jaya_corpus_search_v1(text,text,integer) to service_role;

-- Bounded insert-only learning: serialises runs, no duplicate writes, protects the Free plan.
-- The 200 MiB cap is deliberately below the project's 500 MB quota; keep space for the radio.
create or replace function public.jaya_corpus_ingest_v1(entries jsonb)
returns jsonb language plpgsql volatile security invoker
set search_path = ''
as $func$
declare
  existing integer;
  added integer;
  db_bytes bigint;
  corpus_bytes bigint;
begin
  if jsonb_typeof(entries) is distinct from 'array' or jsonb_array_length(entries) > 400 then
    raise exception 'Invalid bounded corpus batch';
  end if;
  if not pg_try_advisory_xact_lock(731820271) then
    return jsonb_build_object('inserted',0,'state','busy');
  end if;
  db_bytes := pg_database_size(current_database());
  corpus_bytes := pg_total_relation_size('public.jaya_world_corpus'::regclass);
  if db_bytes >= 200*1024*1024 or corpus_bytes >= 100*1024*1024 then
    return jsonb_build_object('inserted',0,'state','storage_cap','database_bytes',db_bytes,'corpus_bytes',corpus_bytes);
  end if;
  select count(*) into existing from public.jaya_world_corpus;
  if existing >= 100000 then
    return jsonb_build_object('inserted',0,'state','row_cap','total',existing);
  end if;
  insert into public.jaya_world_corpus(qid,language,label,description,snapshot_date)
  select r.qid,r.language,r.label,r.description,r.snapshot_date
  from jsonb_to_recordset(entries) as r(qid text, language text, label text, description text, snapshot_date date)
  where r.qid ~ '^Q[1-9][0-9]{0,14}$' and r.language in ('fr','en','es','de','it','nl','pt','pl','ja')
    and char_length(r.label) between 1 and 150 and char_length(r.description) between 1 and 300
    and r.snapshot_date is not null
  limit least(400,100000-existing)
  on conflict (qid,language) do nothing;
  get diagnostics added = row_count;
  return jsonb_build_object('inserted',added,'state','ok','total',existing+added,'database_bytes',db_bytes,'corpus_bytes',corpus_bytes);
end
$func$;
revoke all on function public.jaya_corpus_ingest_v1(jsonb) from public, anon, authenticated;
grant execute on function public.jaya_corpus_ingest_v1(jsonb) to service_role;
commit;
