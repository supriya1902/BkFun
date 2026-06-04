# BKFUN Global V1

BKFUN is a mobile-first proof-based challenge app for Gen Z.

## Core loop

Login → onboarding → daily missions → start challenge → upload proof → earn points → profile timeline → feed → likes/comments/try-this.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then add your Supabase URL and anon key to `.env.local`.

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in SQL Editor.
3. Create a public storage bucket named `proofs`.
4. Enable Email auth. Google OAuth is optional.

## Pages

- `/login`
- `/onboarding`
- `/`
- `/challenges/[id]`
- `/upload`
- `/feed`
- `/leaderboard`
- `/notifications`
- `/profile`
- `/settings`
- `/terms`
- `/privacy`

## Safety

This starter includes:
- report post
- public/private posts
- delete own post support in schema
- safe challenge seed
- account sign out
- RLS policies

For a real global launch, add:
- image moderation API
- admin review dashboard
- legal policy review
- abuse monitoring
