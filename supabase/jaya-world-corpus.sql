-- Optional additive migration. Existing Brain, RLS policies and antenna are untouched.
-- Apply only after explicitly checking the storage quota/backup and approving the pilot.
begin;
create table if not exists public.jaya_world_corpus (
  qid text not null check (qid ~ '^Q[1-9][0-9]{0,14}$'),
  language text not null check (language in ('fr','en','es','de','it','nl','pt')),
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
    and language_code in ('fr','en','es','de','it','nl','pt')
    and c.language = language_code
    and c.search_document @@ q.query
  order by (lower(c.label) = lower(search_text)) desc, pg_catalog.ts_rank(c.search_document,q.query) desc, c.qid
  limit greatest(1, least(coalesce(result_limit,4),5))
$func$;
revoke all on function public.jaya_corpus_search_v1(text,text,integer) from public, anon, authenticated;
grant execute on function public.jaya_corpus_search_v1(text,text,integer) to service_role;
commit;
