#!/bin/bash
export PATH="/Users/aabouelil/.nvm/versions/node/v24.14.1/bin:$PATH"

echo "🚀 Starting Automated Newsroom (Lite Mode)..."

# Kill any existing node processes on 3000 and 3001
echo "🧹 Cleaning up ports 3000 and 3001..."
killall node 2>/dev/null || true

# Start Backend
echo "📡 Starting Backend on Port 3001..."
cd backend && npm run start:dev > ../backend.log 2>&1 &

# Wait for Backend to initialize
sleep 5

# Start Frontend
echo "💻 Starting Frontend on Port 3000..."
cd ../frontend && npm run dev > ../frontend.log 2>&1 &

echo "✅ Success! Open http://localhost:3000 in your browser."
echo "📝 Logs are being saved to backend.log and frontend.log"
