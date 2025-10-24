#!/bin/bash

# KawanLapor Deployment Script

echo "🚀 Deploying KawanLapor..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null
then
    echo "❌ Supabase CLI not found. Please install it first:"
    echo "   npm install -g supabase"
    exit 1
fi

# Deploy Edge Function
echo "📦 Deploying Supabase Edge Function..."
supabase functions deploy make-server-54870fc4 --project-ref $SUPABASE_PROJECT_ID

if [ $? -eq 0 ]; then
    echo "✅ Edge Function deployed successfully!"
else
    echo "❌ Edge Function deployment failed"
    exit 1
fi

# Build frontend
echo "🔨 Building frontend..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Frontend built successfully!"
else
    echo "❌ Frontend build failed"
    exit 1
fi

echo "✨ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Update src/utils/supabase/info.tsx with your Supabase credentials"
echo "2. Deploy the frontend to your hosting provider (Vercel, Netlify, etc.)"
echo "3. Test the application"
