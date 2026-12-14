-- Migração não aplicada. Usar apenas no banco dedicado do agente.
CREATE TABLE IF NOT EXISTS nps_delivery (
  unit_id text NOT NULL,
  response_id text NOT NULL,
  channel text NOT NULL CHECK (channel IN ('email','whatsapp')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','prepared','uncertain','confirmed','failed')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  PRIMARY KEY (unit_id,response_id,channel)
);
-- Não armazenar dados de contato nem texto integral por padrão.
