#!/bin/bash

# CivicPulse - Quick Start Script
echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║          🏙️  CivicPulse Quick Start               ║"
echo "║   Public Issue Reporter & Auto-Escalation System  ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js 18+"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
echo "✅ Backend ready"

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install --silent
echo "✅ Frontend ready"

cd ..

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 Starting CivicPulse..."
echo ""
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000"
echo "  API:      http://localhost:5000/api/health"
echo ""
echo "📋 Demo Accounts:"
echo "  Admin:   admin@civicpulse.gov / password123"
echo "  Citizen: citizen1@demo.com   / password123"
echo "  Officer: officer1@civic.gov  / password123"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Start both servers
if command -v concurrently &> /dev/null; then
  concurrently "cd backend && npm run dev" "cd frontend && npm run dev"
else
  echo "ℹ️  Run these commands in separate terminals:"
  echo ""
  echo "  Terminal 1 (Backend):"
  echo "  cd backend && npm run dev"
  echo ""
  echo "  Terminal 2 (Frontend):"
  echo "  cd frontend && npm run dev"
fi
