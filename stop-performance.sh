#!/bin/zsh
# Stop the Hybrid Services
PROJECT_DIR="/Users/ahmedmohammed/news-dashboard"
cd "$PROJECT_DIR" || exit 1

# Robust PATH for all environments
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"

# Stop Docker Services
docker-compose down

# Stop the Backend (if PID exists)
if [ -f /tmp/news_backend.pid ]; then
  kill $(cat /tmp/news_backend.pid) 2>/dev/null
  rm /tmp/news_backend.pid
fi

# Stop the Frontend (if PID exists)
if [ -f /tmp/news_frontend.pid ]; then
  kill $(cat /tmp/news_frontend.pid) 2>/dev/null
  rm /tmp/news_frontend.pid
fi

echo "All services stopped."

