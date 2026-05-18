# Gym Buddy

A production-ready React Native app built with **Expo**, **TypeScript**, **Supabase**, and **React Native Paper**. Find training partners, generate AI workout plans, swipe to match, and chat in real time.

## Features

- Email + Google OAuth authentication with persisted sessions
- 5-step onboarding with resume support (`user_profiles`)
- AI workout plan generation via Supabase Edge Function (`generate-plan`)
- Weekly workout plan UI with day tabs and set completion tracking
- Swipe-based discovery with mutual match creation
- Real-time chat with workout plan sharing

## Prerequisites

- **Node.js 18+** (required for Expo SDK 52)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Supabase](https://supabase.com) project
- Optional: [Anthropic API key](https://console.anthropic.com/) for AI plans (falls back to rule-based plans without it)

## Setup

### Quick setup (GitHub + Supabase + local `.env`)

Run the automated setup script (requires browser login for GitHub and Supabase):

```bash
cd ~/gym-buddy
./scripts/setup-infra.sh
```

This will:
1. Log you into GitHub and create the `gym-buddy` repository
2. Create a Supabase project and run migrations
3. Deploy the `generate-plan` Edge Function
4. Write your Supabase keys to `.env`

### Manual setup

#### 1. Install dependencies

```bash
cd gym-buddy
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Supabase database

In the [Supabase SQL Editor](https://supabase.com/dashboard), run:

```
supabase/migrations/001_initial_schema.sql
```

Or with Supabase CLI:

```bash
supabase db push
```

### 4. Google OAuth (optional)

1. Enable Google provider in **Authentication → Providers**
2. Add redirect URL: `gymbuddy://**` (and Expo dev URL from `makeRedirectUri`)
3. Configure Google Cloud OAuth client IDs in Supabase

### 5. Deploy Edge Function

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase functions deploy generate-plan
```

The function uses Anthropic when `ANTHROPIC_API_KEY` is set; otherwise it generates a profile-based fallback plan.

### 6. Enable Realtime

In Supabase Dashboard → **Database → Replication**, ensure `messages` is enabled for Realtime (included in migration).

## Run the app

```bash
npx expo start
```

Press `i` for iOS simulator or `a` for Android emulator. Use Expo Go on a physical device.

## Project structure

```
app/           # Expo Router screens (auth, onboarding, main tabs, chat)
components/    # Reusable UI (workout, discover, chat)
lib/           # Supabase client, API helpers, types, theme
store/         # Zustand auth state
hooks/         # Auth initialization
supabase/      # SQL migrations + Edge Functions
```

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Expo SDK 52 + Expo Router |
| Language | TypeScript |
| Backend | Supabase (Auth, Postgres, Realtime, Edge Functions) |
| UI | React Native Paper |
| Navigation | Expo Router (React Navigation) |
| State | Zustand + Supabase |

## License

MIT
