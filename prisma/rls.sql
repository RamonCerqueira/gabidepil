-- Row Level Security (RLS) para PostgreSQL na VPS
-- Executar após `prisma db push` / `prisma migrate deploy`:
--   npm run db:rls
--
-- A aplicação define `SET LOCAL app.role = 'ADMIN'` dentro de transações autenticadas
-- quando acessa dados privados via role de aplicação.

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "site_content" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "business_hours" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "blocked_slots" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "services" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "clients" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "appointments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "appointment_services" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "courses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "course_leads" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "financial_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "whatsapp_logs" ENABLE ROW LEVEL SECURITY;

-- Função auxiliar para checar contexto administrativo na transação
CREATE OR REPLACE FUNCTION is_admin_context() RETURNS boolean AS $$
BEGIN
  RETURN current_setting('app.role', true) = 'ADMIN';
END;
$$ LANGUAGE plpgsql STABLE;

DROP POLICY IF EXISTS site_content_public_read ON "site_content";
CREATE POLICY site_content_public_read ON "site_content" FOR SELECT USING (true);
DROP POLICY IF EXISTS site_content_admin_write ON "site_content";
CREATE POLICY site_content_admin_write ON "site_content"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

-- Leitura pública controlada (catálogo, horários, configurações públicas, cursos e avaliações)
DROP POLICY IF EXISTS studio_settings_public_read ON "studio_settings";
CREATE POLICY studio_settings_public_read ON "studio_settings"
  FOR SELECT USING (true);

DROP POLICY IF EXISTS business_hours_public_read ON "business_hours";
CREATE POLICY business_hours_public_read ON "business_hours"
  FOR SELECT USING (true);

DROP POLICY IF EXISTS categories_public_read ON "categories";
CREATE POLICY categories_public_read ON "categories"
  FOR SELECT USING (active = true OR is_admin_context());

DROP POLICY IF EXISTS services_public_read ON "services";
CREATE POLICY services_public_read ON "services"
  FOR SELECT USING (active = true OR is_admin_context());

DROP POLICY IF EXISTS courses_public_read ON "courses";
CREATE POLICY courses_public_read ON "courses"
  FOR SELECT USING (active = true OR is_admin_context());

DROP POLICY IF EXISTS reviews_public_read ON "reviews";
CREATE POLICY reviews_public_read ON "reviews"
  FOR SELECT USING (active = true OR is_admin_context());

-- Políticas restritas a contexto ADMIN (para role não-superuser)
DROP POLICY IF EXISTS admin_all_users ON "users";
CREATE POLICY admin_all_users ON "users"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_settings ON "studio_settings";
CREATE POLICY admin_write_settings ON "studio_settings"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_hours ON "business_hours";
CREATE POLICY admin_write_hours ON "business_hours"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_blocked ON "blocked_slots";
CREATE POLICY admin_all_blocked ON "blocked_slots"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_categories ON "categories";
CREATE POLICY admin_write_categories ON "categories"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_services ON "services";
CREATE POLICY admin_write_services ON "services"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_clients ON "clients";
CREATE POLICY admin_all_clients ON "clients"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_appointments ON "appointments";
CREATE POLICY admin_all_appointments ON "appointments"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_appt_services ON "appointment_services";
CREATE POLICY admin_all_appt_services ON "appointment_services"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_courses ON "courses";
CREATE POLICY admin_write_courses ON "courses"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_leads ON "course_leads";
CREATE POLICY admin_all_leads ON "course_leads"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_financial ON "financial_entries";
CREATE POLICY admin_all_financial ON "financial_entries"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_write_reviews ON "reviews";
CREATE POLICY admin_write_reviews ON "reviews"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());

DROP POLICY IF EXISTS admin_all_whatsapp_logs ON "whatsapp_logs";
CREATE POLICY admin_all_whatsapp_logs ON "whatsapp_logs"
  FOR ALL USING (is_admin_context()) WITH CHECK (is_admin_context());
