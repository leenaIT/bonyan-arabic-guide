CREATE TABLE public.saved_projects (
 id uuid PRIMARY KEY,
 owner_hash text NOT NULL,
 name text NOT NULL,
 status text NOT NULL DEFAULT 'قيد المراجعة',
 payload jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.saved_projects TO service_role;
ALTER TABLE public.saved_projects ENABLE ROW LEVEL SECURITY;
CREATE INDEX saved_projects_owner_created_idx ON public.saved_projects(owner_hash, created_at DESC);