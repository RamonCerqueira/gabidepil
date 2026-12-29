-- Atualização aditiva para instalações existentes. Os demais modelos não mudam.
CREATE TABLE IF NOT EXISTS "site_content" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "content" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "site_content_pkey" PRIMARY KEY ("id")
);
