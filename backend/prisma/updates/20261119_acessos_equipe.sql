CREATE TABLE IF NOT EXISTS acessos_equipe (
  "barbeiroId" TEXT PRIMARY KEY REFERENCES barbeiros(id) ON DELETE CASCADE,
  usuario TEXT NOT NULL UNIQUE,
  "senhaHash" TEXT NOT NULL,
  provisoria BOOLEAN NOT NULL DEFAULT TRUE,
  "sessaoHash" TEXT UNIQUE,
  "sessaoExpira" TIMESTAMP(3)
);
