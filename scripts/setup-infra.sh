#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Gym Buddy infrastructure setup"
echo ""

# Node via nvm
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  # shellcheck source=/dev/null
  source "$NVM_DIR/nvm.sh"
  nvm use 20 >/dev/null
fi

# GitHub CLI
GH="${GH:-gh}"
if ! command -v "$GH" >/dev/null 2>&1; then
  if [ -x /tmp/gh-install/gh_2.63.2_macOS_arm64/bin/gh ]; then
    GH=/tmp/gh-install/gh_2.63.2_macOS_arm64/bin/gh
  else
    echo "Install GitHub CLI: https://cli.github.com/"
    exit 1
  fi
fi

if ! "$GH" auth status >/dev/null 2>&1; then
  echo "Log in to GitHub (browser will open):"
  "$GH" auth login --web --git-protocol https
fi

if ! "$GH" repo view "$(git config user.name 2>/dev/null || echo "")/gym-buddy" >/dev/null 2>&1; then
  echo "Creating GitHub repository gym-buddy..."
  "$GH" repo create gym-buddy --public --source=. --remote=origin --push --description "Gym Buddy — find training partners with Expo + Supabase"
else
  echo "GitHub repo already exists."
  git remote add origin "$("$GH" repo view gym-buddy --json url -q .url)" 2>/dev/null || true
  git push -u origin master 2>/dev/null || git push -u origin main 2>/dev/null || git push -u origin HEAD
fi

echo ""
echo "==> Supabase setup"
if ! npx supabase projects list >/dev/null 2>&1; then
  echo "Log in to Supabase (browser will open):"
  npx supabase login
fi

echo "Your Supabase organizations:"
npx supabase orgs list

read -r -p "Enter Supabase organization ID: " ORG_ID
read -r -s -p "Enter database password for new project: " DB_PASSWORD
echo ""

echo "Creating Supabase project gym-buddy (this takes ~2 minutes)..."
CREATE_OUTPUT=$(npx supabase projects create gym-buddy --org-id "$ORG_ID" --db-password "$DB_PASSWORD" --region us-east-1)
echo "$CREATE_OUTPUT"

PROJECT_REF=$(echo "$CREATE_OUTPUT" | grep -Eo '[a-z]{20}' | head -1 || true)
if [ -z "$PROJECT_REF" ]; then
  read -r -p "Enter your Supabase project ref (from dashboard URL): " PROJECT_REF
fi

npx supabase link --project-ref "$PROJECT_REF"
npx supabase db push
npx supabase functions deploy generate-plan

echo "Fetching API keys..."
API_JSON=$(npx supabase projects api-keys --project-ref "$PROJECT_REF" -o json)
SUPABASE_URL="https://${PROJECT_REF}.supabase.co"
ANON_KEY=$(echo "$API_JSON" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.find(k=>k.name==='anon')?.api_key||'');")

cat > .env <<ENV
EXPO_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
EXPO_PUBLIC_SUPABASE_ANON_KEY=${ANON_KEY}
ENV

echo ""
echo "Done!"
echo "  GitHub:  $("$GH" repo view gym-buddy --json url -q .url)"
echo "  Supabase: https://supabase.com/dashboard/project/${PROJECT_REF}"
echo "  .env updated locally (not committed)"
echo ""
echo "Add these GitHub repo secrets for CI deploys:"
echo "  SUPABASE_ACCESS_TOKEN  — from https://supabase.com/dashboard/account/tokens"
echo "  SUPABASE_PROJECT_ID    — ${PROJECT_REF}"
echo "  SUPABASE_DB_PASSWORD   — your DB password"
echo ""
echo "Link GitHub in Supabase Dashboard:"
echo "  Project Settings → Integrations → GitHub → Connect repository"
