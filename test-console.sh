#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       ASTRA PLATFORM - COMPREHENSIVE TEST SUITE             ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Test 1: Backend Health Check
echo -e "${YELLOW}[TEST 1] Backend Health Check${NC}"
echo "Endpoint: http://localhost:3000/health"
RESPONSE=$(curl -s -w "\n%{http_code}" http://localhost:3000/health 2>/dev/null)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" == "200" ]; then
  echo -e "${GREEN}✅ PASS${NC} - Backend is running"
  echo "Response: $BODY"
else
  echo -e "${RED}❌ FAIL${NC} - Backend not responding (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
fi
echo ""

# Test 2: Login Endpoint
echo -e "${YELLOW}[TEST 2] Login Endpoint${NC}"
echo "Endpoint: POST http://localhost:3000/api/auth/login"
echo "Credentials: admin@astra.local / Admin@123456"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@astra.local","password":"Admin@123456"}' 2>/dev/null)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" == "200" ] || [ "$HTTP_CODE" == "201" ]; then
  echo -e "${GREEN}✅ PASS${NC} - Login successful"
  TOKEN=$(echo "$BODY" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
  echo "Token received: ${TOKEN:0:20}..."
else
  echo -e "${RED}❌ FAIL${NC} - Login failed (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
fi
echo ""

# Test 3: Get Profile
if [ ! -z "$TOKEN" ]; then
  echo -e "${YELLOW}[TEST 3] Get User Profile${NC}"
  echo "Endpoint: GET http://localhost:3000/api/auth/profile"
  RESPONSE=$(curl -s -w "\n%{http_code}" http://localhost:3000/api/auth/profile \
    -H "Authorization: Bearer $TOKEN" 2>/dev/null)
  HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
  BODY=$(echo "$RESPONSE" | head -n-1)

  if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Profile retrieved"
    echo "Response: $BODY"
  else
    echo -e "${RED}❌ FAIL${NC} - Profile retrieval failed (HTTP $HTTP_CODE)"
  fi
else
  echo -e "${RED}⊘ SKIP${NC} - No valid token from login"
fi
echo ""

# Test 4: List Servers
if [ ! -z "$TOKEN" ]; then
  echo -e "${YELLOW}[TEST 4] List Servers${NC}"
  echo "Endpoint: GET http://localhost:3000/api/servers"
  RESPONSE=$(curl -s -w "\n%{http_code}" http://localhost:3000/api/servers \
    -H "Authorization: Bearer $TOKEN" 2>/dev/null)
  HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
  BODY=$(echo "$RESPONSE" | head -n-1)

  if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Servers retrieved"
    COUNT=$(echo "$BODY" | grep -o '"id"' | wc -l)
    echo "Total servers: $COUNT"
  else
    echo -e "${RED}❌ FAIL${NC} - Servers retrieval failed (HTTP $HTTP_CODE)"
  fi
else
  echo -e "${RED}⊘ SKIP${NC} - No valid token"
fi
echo ""

# Test 5: Check Pterodactyl Configuration
echo -e "${YELLOW}[TEST 5] Pterodactyl Configuration${NC}"
PTERODACTYL_URL=$(grep PTERODACTYL_URL backend/.env 2>/dev/null | cut -d'=' -f2)
PTERODACTYL_API_KEY=$(grep PTERODACTYL_API_KEY backend/.env 2>/dev/null | cut -d'=' -f2)

if [ ! -z "$PTERODACTYL_URL" ]; then
  echo -e "${GREEN}✅ PASS${NC} - PTERODACTYL_URL configured: $PTERODACTYL_URL"
else
  echo -e "${RED}❌ FAIL${NC} - PTERODACTYL_URL not configured"
fi

if [ ! -z "$PTERODACTYL_API_KEY" ]; then
  # show only a short prefix when printing
  SHORT_KEY=$(echo "$PTERODACTYL_API_KEY" | cut -c1-20)
  echo -e "${GREEN}✅ PASS${NC} - PTERODACTYL_API_KEY configured: ${SHORT_KEY}..."
else
  echo -e "${RED}❌ FAIL${NC} - PTERODACTYL_API_KEY not configured"
fi
echo ""

# Test 6: Test Pterodactyl Connection
if [ ! -z "$PTERODACTYL_URL" ] && [ ! -z "$PTERODACTYL_API_KEY" ]; then
  echo -e "${YELLOW}[TEST 6] Pterodactyl Panel Connection${NC}"
  echo "Testing connection to: $PTERODACTYL_URL"
  # Use the application API endpoint which is available for admin API keys
  RESPONSE=$(curl -s -w "\n%{http_code}" "$PTERODACTYL_URL/api/application/nests" \
    -H "Authorization: Bearer $PTERODACTYL_API_KEY" 2>/dev/null)
  HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

  if [ "$HTTP_CODE" == "200" ] || [ "$HTTP_CODE" == "401" ] || [ "$HTTP_CODE" == "403" ]; then
    echo -e "${GREEN}✅ PASS${NC} - Pterodactyl panel is reachable (HTTP $HTTP_CODE)"
  else
    echo -e "${RED}❌ FAIL${NC} - Cannot reach Pterodactyl (HTTP $HTTP_CODE)"
    echo "Check that Pterodactyl is running on: $PTERODACTYL_URL"
  fi
else
  echo -e "${YELLOW}⊘ SKIP${NC} - Pterodactyl not configured"
fi
echo ""

# Test 7: Frontend Status
echo -e "${YELLOW}[TEST 7] Frontend Status${NC}"
echo "Endpoint: http://localhost:5173"
RESPONSE=$(curl -s -w "\n%{http_code}" http://localhost:5173 2>/dev/null)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" == "200" ]; then
  echo -e "${GREEN}✅ PASS${NC} - Frontend is running"
else
  echo -e "${RED}❌ FAIL${NC} - Frontend not responding (HTTP $HTTP_CODE)"
fi
echo ""

# Summary
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                    ARCHITECTURE OVERVIEW                    ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo "Frontend     → http://localhost:5173  (React + Vite)"
echo "Backend      → http://localhost:3000  (Express + Node.js)"
echo "Pterodactyl  → $PTERODACTYL_URL (External Game Server Panel)"
echo "Database     → SQLite (astra.db)"
echo ""
echo -e "${BLUE}Data Flow:${NC}"
echo "1. Browser  → Frontend (5173)"
echo "2. Frontend → Backend API (3000)"
echo "3. Backend  → Pterodactyl Panel (configured URL)"
echo "4. WebSocket → Real-time updates via Socket.io"
echo ""
echo -e "${GREEN}Test Complete!${NC}"
