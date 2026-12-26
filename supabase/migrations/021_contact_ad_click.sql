-- ─────────────────────────────────────────────────────────────
-- La Trastienda — Clic del anuncio de Google en los contactos
-- Solo llega relleno si la persona aceptó las cookies de publicidad.
-- Aplicar ANTES de publicar el código que escribe estas columnas.
-- ─────────────────────────────────────────────────────────────

alter table contact_messages
  add column if not exists ad_click_type text check (ad_click_type in ('gclid', 'gbraid', 'wbraid')),
  add column if not exists ad_click_id   text check (char_length(ad_click_id) <= 200);
