# MangaMirai — Supabase setup

The app runs with clean empty states until these steps are done, then it goes
fully live. No fake data is ever shown.

## 1. Create a project
Create a Supabase project, then copy the values into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...        # server only
NEXT_PUBLIC_SOLANA_CLUSTER=devnet
```

## 2. Apply migrations
Run the SQL files in order in the Supabase SQL editor (or `supabase db push`
with the CLI):

1. `migrations/0001_schema.sql`
2. `migrations/0002_functions.sql`
3. `migrations/0003_rls.sql`
4. `migrations/0004_seed_badges.sql`

## 3. Auth settings
- Enable Email provider.
- For local dev you may disable "Confirm email" so signups sign in immediately.
  With confirmation on, the app shows a "check your email" message.

## 4. Create an admin
Sign up through the app first (this creates a `profiles` row via the
`handle_new_user` trigger), then promote yourself:

```sql
update public.profiles set role = 'admin' where username = 'your_username';
-- or by email:
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'you@example.com');
```

Now `/admin` is accessible and you can create + resolve real markets.

## Notes
- Market percentages are computed from real predictions only. With zero picks a
  market shows "No picks yet" — never a fabricated 50/50.
- `token_positions` rows are only created after a verified on-chain transaction.
  Token markets show "coming soon" until that flow is implemented.
