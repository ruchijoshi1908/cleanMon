# Database Setup (Supabase + PostGIS)

1. Create a new Supabase project.
2. Open the **SQL Editor** in the Supabase dashboard.
3. Run `database/schema.sql` to create extensions, tables, indexes, RLS policies, and the private `evidence-images` storage bucket.
4. Optionally run `database/seed.sql` for synthetic demonstration data.
5. Copy your Project URL, Anon Key, and Service Role Key into `backend/.env` and set `DATABASE_ENABLED=true`.
6. Note: Tables referencing `auth.users` (such as `users`) require creating test users via Supabase Auth before inserting player rows.
