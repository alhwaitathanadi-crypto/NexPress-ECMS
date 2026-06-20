#!/bin/zsh
# Go to the project directory
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR" || exit 1

# Robust PATH for all environments
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"

# Start the Docker services in the background
# This starts the database, redis, backend, and frontend
docker-compose up -d

# Wait a few seconds for the frontend to be ready
sleep 5

# Open the site in the default browser
open "http://localhost:3000"

