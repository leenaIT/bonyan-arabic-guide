ALTER TABLE public.saved_projects ADD COLUMN confirmation_key text;
CREATE UNIQUE INDEX saved_projects_owner_confirmation_idx ON public.saved_projects(owner_hash, confirmation_key);