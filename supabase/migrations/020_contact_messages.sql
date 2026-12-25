-- ─────────────────────────────────────────────────────────────
-- La Trastienda — Mensajes de los formularios de contacto
-- Copia en base de datos: si falla el correo, el contacto no se pierde.
-- Solo service_role (Server Action). Sin policies = nadie más accede.
-- ─────────────────────────────────────────────────────────────

create table if not exists contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) <= 100),
  email      text not null check (char_length(email) <= 254),
  phone      text check (char_length(phone) <= 30),
  stores     text check (char_length(stores) <= 30),
  audience   text not null,
  message    text not null check (char_length(message) <= 5000),
  campaign   text check (char_length(campaign) <= 200),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx on contact_messages (created_at desc);

alter table contact_messages enable row level security;
revoke all on contact_messages from anon, authenticated;
grant select, insert, update, delete on contact_messages to service_role;
