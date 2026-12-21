-- Ensure Supabase PostgREST roles (service_role, anon, authenticated) have proper SQL privileges.
-- Row Level Security (RLS) policies remain enabled and strictly enforce access rules.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;

-- Public catalogue read-only access (filtered by RLS policies)
GRANT SELECT ON public.salons, public.services, public.salon_services, public.settings TO anon, authenticated;
