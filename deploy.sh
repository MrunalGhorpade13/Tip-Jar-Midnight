#!/usr/bin/env bash
# deploy.sh — Deploy tipjar contract to local Midnight devnet and run smoke-test
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
RED='\033[0;31m'
RESET='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MANAGED_DIR="$SCRIPT_DIR/contract/managed"

echo -e "${BOLD}=== Private Tip Jar — Deploy & Smoke Test ===${RESET}"
echo ""

# Sanity: compiled artifacts must exist
if [ ! -d "$MANAGED_DIR" ] || [ -z "$(ls -A "$MANAGED_DIR" 2>/dev/null)" ]; then
  echo -e "${RED}✗ No compiled artifacts found at $MANAGED_DIR${RESET}"
  echo "  Run ./compile.sh first."
  exit 1
fi

# Sanity: devnet reachable
for CHECK_URL in "http://localhost:9944" "http://localhost:6300"; do
  if ! curl -sf "$CHECK_URL" &>/dev/null 2>&1; then
    # Node speaks WebSocket so a curl failure is expected, but the port must be open
    if ! nc -z localhost "${CHECK_URL##*:}" 2>/dev/null; then
      echo -e "${RED}✗ Devnet not reachable at $CHECK_URL${RESET}"
      echo "  Run ./devnet.sh first and wait for all services to start."
      exit 1
    fi
  fi
done

echo -e "${GREEN}✓ Compiled artifacts found${RESET}"
echo -e "${GREEN}✓ Devnet appears to be running${RESET}"
echo ""
echo "Running deployment script..."
echo ""

npm run deploy --workspace=contract
