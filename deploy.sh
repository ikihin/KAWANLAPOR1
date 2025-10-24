#!/usr/bin/env bash
set -euo pipefail

# Build frontend
npm run build

echo "Frontend built in ./dist"

echo "To deploy Supabase Edge Function (example):"
echo "  supabase functions deploy make-server-54870fc4 --project-ref <PROJECT_REF>"
