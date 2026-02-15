#!/bin/bash
# Start both frontend and backend services

echo "🚀 Starting Travella..."
echo ""

# Check Node version
NODE_VERSION=$(node -v)
echo "Node version: $NODE_VERSION"
echo ""

# Start backend in background
echo "📦 Starting backend (port 3001)..."
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
cd ..

# Wait a bit for backend to start
sleep 2

# Start frontend in background
echo "🎨 Starting frontend (port 5173)..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
cd ..

echo ""
echo "✅ Both services started!"
echo ""
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend:  http://localhost:3001"
echo ""
echo "📄 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "To stop services:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Or save PIDs to file for later:"
echo "$BACKEND_PID" > .pids
echo "$FRONTEND_PID" >> .pids
