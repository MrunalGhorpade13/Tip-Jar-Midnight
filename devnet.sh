#!/usr/bin/env bash
# devnet.sh — Start the Midnight local devnet (node + indexer + proof server)
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
RESET='\033[0m'

DEVNET_DIR="${MIDNIGHT_DEVNET_DIR:-$HOME/midnight-local-dev}"

echo -e "${BOLD}=== Starting Midnight Local Devnet ===${RESET}"
echo ""

# Check Docker
if ! docker info &>/dev/null 2>&1; then
  echo -e "${RED}✗ Docker is not running. Start Docker first.${RESET}"
  exit 1
fi

# Check devnet directory
if [ ! -d "$DEVNET_DIR" ]; then
  echo -e "${RED}✗ Devnet not found at $DEVNET_DIR${RESET}"
  echo "  Run ./setup.sh first, or set MIDNIGHT_DEVNET_DIR to override."
  exit 1
fi

echo "  Devnet directory: $DEVNET_DIR"
echo ""

# Check if already running
if docker ps --format '{{.Names}}' 2>/dev/null | grep -q 'midnight'; then
  echo -e "${YELLOW}⚠ Midnight containers appear to already be running:${RESET}"
  docker ps --format '  {{.Names}} ({{.Status}})' | grep midnight || true
  echo ""
  echo "To stop:  cd $DEVNET_DIR && npm run stop  (or docker compose down)"
  exit 0
fi

echo -e "${BOLD}Pulling latest devnet images and starting...${RESET}"
echo "(This may take several minutes on the first run)"
echo ""

cd "$DEVNET_DIR"

# Start devnet — midnight-local-dev uses npm start which runs docker compose
npm start &
DEVNET_PID=$!

echo ""
echo -e "${BOLD}Waiting for services to become ready...${RESET}"
echo "  Node:         ws://localhost:9944"
echo "  Indexer:      http://localhost:8088/api/v1/graphql"
echo "  Proof server: http://localhost:6300"
echo ""

# Poll proof server readiness (it starts last)
MAX_WAIT=120
WAITED=0
while ! curl -s http://localhost:6300/health &>/dev/null 2>&1; do
  if [ $WAITED -ge $MAX_WAIT ]; then
    echo -e "${YELLOW}⚠ Proof server not responding after ${MAX_WAIT}s.${RESET}"
    echo "  Check logs: cd $DEVNET_DIR && docker compose logs -f proof-server"
    break
  fi
  sleep 5
  WAITED=$((WAITED + 5))
  echo "  ... waiting for proof server ($WAITED/${MAX_WAIT}s)"
done

if curl -s http://localhost:6300/health &>/dev/null 2>&1; then
  echo ""
  echo -e "${GREEN}✓ All services are running!${RESET}"
  echo ""
  echo "Keep this terminal open. To stop the devnet: Ctrl+C"
  echo ""
  wait $DEVNET_PID
else
  echo ""
  echo "Devnet started (PID $DEVNET_PID). Monitor logs manually."
fi
