# Supabase Setup

This app uses a **Supabase sandbox project** with the public anon key only. Do not use or expose the service role key.

## 1. Create tables, storage bucket, and seed data

Apply **every** file in `supabase/migrations/`, in filename order. Later migrations add the photo storage bucket and the policies for creating, editing, and deleting projects, so skipping them breaks those features.

Using one of:

- **Supabase Dashboard:** SQL Editor → paste and run each migration file in order.
- **Supabase CLI:** `supabase link` then `supabase db push`.

Verify storage is configured:

```bash
npm run verify:supabase
```

Run this after steps 2 and 3. It checks that sign-ups are off and that signed-out visitors cannot write. To also test editing and photo uploads, set `VERIFY_EMAIL` and `VERIFY_PASSWORD` in `.env.local` to an editor account.

The migrations create:

- `project_categories` — seeded with seven project categories
- `team_members` — stores team member profiles
- `team-member-photos` storage bucket — public read, signed-in upload for profile images
- Row Level Security policies: anyone can read, only signed-in accounts can create, edit, or delete

## 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in your sandbox project values from **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Set up editor accounts

Any signed-in account can edit the whole directory, so accounts must be created by you.

1. In the Supabase Dashboard, open the **Authentication** settings and turn off new user sign-ups and anonymous sign-ins. **Editing is not protected until sign-ups are off.**
2. Under **Authentication → Users**, add a user with an email and password for each editor, and mark the email as confirmed.

## 4. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tables

### `project_categories`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| name | text | Unique category name |
| description | text | Optional |
| team_lead | text | Optional |
| website_url | text | Optional project website |
| created_at | timestamptz | Default now |

### `team_members`

| Column | Type | Notes |
|--------|------|-------|
| id | uuid | Primary key |
| project_category_id | uuid | FK → project_categories, ON DELETE SET NULL |
| name | text | Required |
| role | text | Required |
| photo_url | text | Optional public URL from Supabase Storage upload |
| project_assignment | text | Optional |
| favorite_stack | text | Optional |
| current_focus | text | Optional |
| learning_goal | text | Optional |
| fun_fact | text | Optional |
| profile_url | text | Optional GitHub profile URL |
| created_at | timestamptz | Default now |
| updated_at | timestamptz | Default now |

### Storage: `team-member-photos`

Public bucket for uploaded profile photos. Accepts JPG, PNG, WebP, and GIF up to 5 MB.
