#!/bin/bash

# Quick start script for Liquid Typography News Visualization
# Run this to set up and start everything

set -e  # Exit on error

echo "=========================================="
echo "Liquid Typography News Visualization"
echo "Quick Start Script"
echo "=========================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."
command -v docker >/dev/null 2>&1 || { echo "❌ Docker not found. Please install Docker Desktop."; exit 1; }

# Check for docker-compose or docker compose
if command -v docker-compose >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
elif docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
else
    echo "❌ Docker Compose not found. Please install Docker Desktop or Docker Compose."
    exit 1
fi

command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Please install Node.js 18+."; exit 1; }
echo "✓ All prerequisites found (using: $DOCKER_COMPOSE)"
echo ""

# Start backend services
echo "Starting backend services (PostgreSQL, Redis, FastAPI)..."
$DOCKER_COMPOSE up -d
echo "✓ Backend services started"
echo ""

# Wait for backend to be ready
echo "Waiting for backend to initialize (this may take 5-10 minutes on first run)..."
sleep 10

# Check if backend is ready
MAX_RETRIES=60
RETRY_COUNT=0
until curl -s http://localhost:8000/api/health > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT+1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo "❌ Backend failed to start. Check logs with: docker-compose logs backend"
        exit 1
    fi
    echo "Waiting for backend... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 5
done
echo "✓ Backend is ready!"
echo ""

# Check if database has data
WEEK_COUNT=$(curl -s http://localhost:8000/api/weeks | grep -o "total_weeks" | wc -l || echo "0")
if [ "$WEEK_COUNT" = "0" ]; then
    echo "No data found. Generating mock data..."
    $DOCKER_COMPOSE exec -T backend python /app/../mock_data/generate_demo_data.py
    echo "✓ Mock data generated"
else
    echo "✓ Database already has data"
fi
echo ""

# Install frontend dependencies if needed
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    echo "✓ Frontend dependencies installed"
else
    echo "✓ Frontend dependencies already installed"
fi
echo ""

# Display information
echo "=========================================="
echo "Setup Complete! 🎉"
echo "=========================================="
echo ""
echo "Backend API:  http://localhost:8000"
echo "API Docs:     http://localhost:8000/docs"
echo "Frontend:     Starting on http://localhost:5173"
echo ""
echo "To start the frontend, run:"
echo "  cd frontend && npm run dev"
echo ""
echo "Or open a new terminal and run:"
echo "  cd /Users/dylanmartin/NewsArtVisuals/frontend"
echo "  npm run dev"
echo ""
echo "To stop backend services:"
echo "  $DOCKER_COMPOSE down"
echo ""
echo "For troubleshooting, see SETUP_GUIDE.md"
echo "=========================================="
echo ""

# Ask if user wants to start frontend
read -p "Start frontend now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd frontend
    npm run dev
fi

