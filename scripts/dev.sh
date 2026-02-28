#!/bin/bash

# Start API
echo "Starting API server..."
uv run uvicorn src.api.main:app --reload --port 8000 &
API_PID=$!

# Wait for API to start
sleep 3

# Start Dashboard
echo "Starting Dashboard..."
npm run dev &
DASHBOARD_PID=$!

echo "Servers started!"
echo "API: http://localhost:8000"
echo "Dashboard: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Handle shutdown
trap "kill $API_PID $DASHBOARD_PID; exit" INT TERM

wait
