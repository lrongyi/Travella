#!/bin/bash
# Stop both frontend and backend services

echo "🛑 Stopping Travella services..."
echo ""

if [ -f .pids ]; then
  while read pid; do
    if ps -p $pid > /dev/null 2>&1; then
      echo "Stopping process $pid..."
      kill $pid
    fi
  done < .pids
  rm .pids
  echo "✅ Services stopped"
else
  echo "No .pids file found. Searching for processes..."
  
  # Find and kill node processes running on ports 3001 and 5173
  BACKEND_PID=$(lsof -ti:3001)
  FRONTEND_PID=$(lsof -ti:5173)
  
  if [ ! -z "$BACKEND_PID" ]; then
    echo "Stopping backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID
  fi
  
  if [ ! -z "$FRONTEND_PID" ]; then
    echo "Stopping frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID
  fi
  
  if [ -z "$BACKEND_PID" ] && [ -z "$FRONTEND_PID" ]; then
    echo "No running services found"
  else
    echo "✅ Services stopped"
  fi
fi
