#!/bin/bash

# ASTRA Platform - Interactive Testing Menu

show_menu() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        ASTRA PLATFORM - TESTING MENU                   ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    echo "Current Directory: $(pwd)"
    echo ""
    echo "SELECT AN OPTION:"
    echo ""
    echo "  [1] 🧪 Run Bash Test Suite (Quick - 7 tests in 5-10s)"
    echo "  [2] 🧪 Run Node.js Test Suite (Detailed - 7 tests with WebSocket)"
    echo "  [3] 🧪 Run Both Test Suites (Full - 20-30 seconds)"
    echo ""
    echo "  [4] 📖 View Testing Guide (TESTING.md)"
    echo "  [5] 📄 View Quick Reference (QUICK_REFERENCE.md)"
    echo "  [6] 🚀 View Testing Summary (TESTING_SUMMARY.md)"
    echo ""
    echo "  [7] 📋 Show Quick Start Instructions"
    echo "  [8] 🔧 Setup & Troubleshooting Help"
    echo "  [9] 📊 View Test Results History"
    echo ""
    echo "  [0] ❌ Exit Menu"
    echo ""
    echo "────────────────────────────────────────────────────────"
}

show_quick_start() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        ASTRA - QUICK START (Copy & Paste)              ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    echo "STEP 1: Start Backend (Terminal 1)"
    echo "─────────────────────────────────"
    echo "cd /workspaces/Astra/backend && npm run dev"
    echo ""
    echo "STEP 2: Start Frontend (Terminal 2)"
    echo "──────────────────────────────────"
    echo "cd /workspaces/Astra/frontend && npm run dev"
    echo ""
    echo "STEP 3: Run Tests (Terminal 3)"
    echo "──────────────────────────────"
    echo "cd /workspaces/Astra"
    echo "bash test-console.sh    # Quick test"
    echo "npm run test            # Detailed test"
    echo ""
    echo "STEP 4: Login (if manual testing)"
    echo "─────────────────────────────────"
    echo "URL:      http://localhost:5173"
    echo "Email:    admin@astra.local"
    echo "Password: Admin@123456"
    echo ""
    echo "Press ENTER to continue..."
    read
}

show_troubleshooting() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        ASTRA - TROUBLESHOOTING QUICK FIX                ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    echo "COMMON ISSUES & SOLUTIONS:"
    echo "─────────────────────────"
    echo ""
    echo "❌ Backend not responding"
    echo "   → cd backend && npm run dev"
    echo ""
    echo "❌ Login fails (User not found)"
    echo "   → npx tsx backend/create-admin.ts"
    echo ""
    echo "❌ Port 3000 already in use"
    echo "   → lsof -i :3000"
    echo "   → kill -9 <PID>"
    echo ""
    echo "❌ Port 5173 already in use"
    echo "   → lsof -i :5173"
    echo "   → kill -9 <PID>"
    echo ""
    echo "❌ WebSocket connection fails"
    echo "   → Restart backend"
    echo "   → Check browser console (F12)"
    echo ""
    echo "❌ Database error"
    echo "   → rm backend/astra.db"
    echo "   → npm run dev (will recreate)"
    echo ""
    echo "❌ Pterodactyl test fails"
    echo "   → Set PTERODACTYL_URL in backend/.env"
    echo "   → Set PTERODACTYL_API_KEY in backend/.env"
    echo "   → Restart backend"
    echo ""
    echo "VERIFICATION COMMANDS:"
    echo "────────────────────"
    echo "Check if backends running:"
    echo "  lsof -i :3000     # Backend port"
    echo "  lsof -i :5173     # Frontend port"
    echo ""
    echo "Check logs:"
    echo "  tail -f backend/logs/error.log"
    echo "  tail -f backend/logs/combined.log"
    echo ""
    echo "Check database:"
    echo "  ls -la backend/astra.db"
    echo ""
    echo "Check dependencies:"
    echo "  node --version    # Should be >= 18"
    echo "  npm --version     # Should be >= 9"
    echo ""
    echo "Press ENTER to continue..."
    read
}

run_bash_tests() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        Running Bash Test Suite                         ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    
    if [ -f "test-console.sh" ]; then
        bash test-console.sh
    else
        echo "❌ Error: test-console.sh not found"
        echo "   Make sure you're in /workspaces/Astra directory"
    fi
    
    echo ""
    echo "Press ENTER to return to menu..."
    read
}

run_node_tests() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        Running Node.js Test Suite                      ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    
    if [ -f "test-suite.mjs" ]; then
        node test-suite.mjs
    else
        echo "❌ Error: test-suite.mjs not found"
        echo "   Make sure you're in /workspaces/Astra directory"
    fi
    
    echo ""
    echo "Press ENTER to return to menu..."
    read
}

run_both_tests() {
    clear
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║        Running Both Test Suites                        ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    
    npm run test:all
    
    echo ""
    echo "Press ENTER to return to menu..."
    read
}

view_file() {
    local file=$1
    if [ -f "$file" ]; then
        clear
        less "$file"
    else
        clear
        echo "❌ Error: $file not found"
        echo "   Make sure you're in /workspaces/Astra directory"
        echo ""
        echo "Press ENTER to continue..."
        read
    fi
}

# Main loop
while true; do
    show_menu
    read -p "Enter your choice [0-9]: " choice
    
    case $choice in
        1)  run_bash_tests ;;
        2)  run_node_tests ;;
        3)  run_both_tests ;;
        4)  view_file "TESTING.md" ;;
        5)  view_file "QUICK_REFERENCE.md" ;;
        6)  view_file "TESTING_SUMMARY.md" ;;
        7)  show_quick_start ;;
        8)  show_troubleshooting ;;
        9)  view_file "TEST_RESULTS.md" ;;
        0)  
            clear
            echo "Goodbye! 👋"
            exit 0
            ;;
        *)  
            echo "Invalid option. Please try again."
            sleep 1
            ;;
    esac
done
