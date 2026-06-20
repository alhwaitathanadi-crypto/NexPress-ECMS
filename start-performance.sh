#!/bin/zsh
# High Performance Startup Script for Mac
# Robust PATH for all environments (including macOS Shortcuts)
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"

# Go to the project directory
PROJECT_DIR="/Users/ahmedmohammed/news-dashboard"
cd "$PROJECT_DIR" || exit 1

# Start only the essential infrastructure in Docker
# (Database and Redis) in background
docker-compose up -d db redis

# Start the Backend and Frontend natively (much faster on Mac)
# We run them in the background and log to /tmp for easy debugging

# Start Backend
echo "Starting Backend..."
cd "$PROJECT_DIR/backend" && npm run start:dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

# Wait a moment
sleep 2

# Start Frontend
echo "Starting Frontend..."
cd "$PROJECT_DIR/frontend" && npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!

# Save PIDs to stop them later
echo $BACKEND_PID > /tmp/news_backend.pid
echo $FRONTEND_PID > /tmp/news_frontend.pid

# Wait for readiness
echo "Starting services natively for best performance..."
sleep 10

# Open the browser
open "http://localhost:3000"

