-- ─────────────────────────────────────────────────────────────
-- La Trastienda — Contador de envíos de los formularios
-- Sustituye a Upstash Redis. La clave lleva la IP cifrada (HMAC), nunca en claro.
-- Solo service_role. Aplicar ANTES de publicar el código que llama a la función.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.rate_limits (
  key        text primary key check (char_length(key) <= 200),
  hits       timestamptz[] not null default '{}',
  expires_at timestamptz not null
);

create index if not exists rate_limits_expires_at_idx on public.rate_limits (expires_at);

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant select, insert, update, delete on public.rate_limits to service_role;

-- Ventana deslizante: true si el envío cabe en el límite (y lo cuenta), false si no.
create or replace function public.check_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_window interval := make_interval(secs => p_window_seconds);
  v_now    timestamptz;
  v_hits   timestamptz[];
begin
  -- Un solo envío a la vez por clave: dos simultáneos no pueden colarse
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  v_now := clock_timestamp();

  -- Limpieza de contadores caducados, sin esperar a filas que use otro envío
  delete from public.rate_limits
  where key in (
    select r.key from public.rate_limits r
    where r.expires_at < v_now and r.key <> p_key
    limit 100
    for update skip locked
  );

  select coalesce(array_agg(h), '{}') into v_hits
  from public.rate_limits r, unnest(r.hits) as h
  where r.key = p_key and h > v_now - v_window;

  if cardinality(v_hits) >= p_max then
    return false;
  end if;

  insert into public.rate_limits as r (key, hits, expires_at)
  values (p_key, v_hits || v_now, v_now + v_window)
  on conflict (key) do update set hits = excluded.hits, expires_at = excluded.expires_at;

  return true;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
