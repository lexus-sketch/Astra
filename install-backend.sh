#!/bin/bash

# Install backend dependencies (SQLite instead of PostgreSQL)
echo "Installing backend dependencies..."
cd backend
npm install

# Return to root
cd ..

echo "✓ Dependencies installed!"
echo ""
echo "You can now start the backend with:"
echo "  npm run dev -w backend"
echo ""
echo "No PostgreSQL setup needed - using SQLite instead!"
