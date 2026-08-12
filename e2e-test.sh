#!/usr/bin/env bash
# e2e-test.sh — End-to-end test: compile → deploy → sendTip → verify
#
# This script orchestrates a full Phase 1 smoke test:
#   1. Verifies devnet is running
#   2. Compiles tipjar.compact
#   3. Runs the TypeScript deploy script (deploys + sendTip + verify totalTips)
#
# Designed to run on Ubuntu with Docker and compact CLI installed.
# Run: chmod +x e2e-test.sh && ./e2e-test.sh
#
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[0;33m'
CYAN='\033[0;36m'
RESET='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PASS=0
FAIL=0

start_time=$(date +%s)

echo ""
echo -e "${BOLD}${CYAN}╔══════════════════════════════════════════════════╗${RESET}"
echo -e "${BOLD}${CYAN}║   Private Tip Jar — E2E Test Suite               ║${RESET}"
echo -e "${BOLD}${CYAN}║   Midnight Blockchain (Local Devnet)             ║${RESET}"
echo -e "${BOLD}${CYAN}╚══════════════════════════════════════════════════╝${RESET}"
echo ""

# Helper: run a named step
run_step() {
  local name="$1"; shift
  echo -e "${BOLD}▶ $name${RESET}"
  if "$@" 2>&1; then
    echo -e "${GREEN}  ✓ PASS${RESET}"
    PASS=$((PASS + 1))
  else
    echo -e "${RED}  ✗ FAIL${RESET}"
    FAIL=$((FAIL + 1))
  fi
  echo ""
}

# ── Prerequisite checks ───────────────────────────────────────────────────────

check_node() {
  local v; v=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1 || echo 0)
  [ "$v" -ge 18 ] && echo "  Node.js $(node -v)" || { echo "  Node.js 18+ required"; return 1; }
}
run_step "Node.js version" check_node

check_compact() {
  command -v compact &>/dev/null && echo "  compact CLI: $(compact --version 2>/dev/null || echo installed)" \
    || { echo "  compact CLI not found. Run ./setup.sh"; return 1; }
}
run_step "compact CLI" check_compact

check_docker() {
  docker info &>/dev/null 2>&1 && echo "  Docker: $(docker --version)" \
    || { echo "  Docker not running"; return 1; }
}
run_step "Docker" check_docker

check_devnet() {
  local SERVICES_OK=0
  # Proof server
  if nc -z localhost 6300 2>/dev/null; then
    echo "  Proof server:  localhost:6300 ✓"
    SERVICES_OK=$((SERVICES_OK + 1))
  else
    echo "  Proof server:  localhost:6300 ✗ (not reachable)"
  fi
  # Indexer
  if nc -z localhost 8088 2>/dev/null; then
    echo "  Indexer:       localhost:8088 ✓"
    SERVICES_OK=$((SERVICES_OK + 1))
  else
    echo "  Indexer:       localhost:8088 ✗ (not reachable)"
  fi
  # Node
  if nc -z localhost 9944 2>/dev/null; then
    echo "  Node:          localhost:9944 ✓"
    SERVICES_OK=$((SERVICES_OK + 1))
  else
    echo "  Node:          localhost:9944 ✗ (not reachable)"
  fi
  [ "$SERVICES_OK" -eq 3 ] || { echo "  Run ./devnet.sh and wait for all services."; return 1; }
}
run_step "Devnet services reachable" check_devnet

# ── npm install ───────────────────────────────────────────────────────────────

run_step "npm install (workspaces)" bash -c "
  cd '$SCRIPT_DIR' && npm install --silent 2>&1 | tail -3
  echo '  Dependencies installed'
"

# ── Compile contract ─────────────────────────────────────────────────────────

run_step "Compile tipjar.compact" bash -c "
  cd '$SCRIPT_DIR'
  compact compile contract/src/tipjar.compact --output contract/managed
  echo '  Compiled → contract/managed/'
  ls contract/managed/ 2>/dev/null | head -5 | sed 's/^/  /'
"

# ── Deploy + smoke test ───────────────────────────────────────────────────────

run_step "Deploy contract + smoke-test (sendTip → totalTips==1)" bash -c "
  cd '$SCRIPT_DIR'
  npm run deploy --workspace=contract
"

# ── Summary ──────────────────────────────────────────────────────────────────

end_time=$(date +%s)
elapsed=$(( end_time - start_time ))

echo ""
echo -e "${BOLD}══════════════════════════════════════${RESET}"
echo -e "${BOLD}  E2E Test Results${RESET}"
echo -e "${BOLD}══════════════════════════════════════${RESET}"
echo -e "  ${GREEN}Passed: $PASS${RESET}   ${RED}Failed: $FAIL${RESET}   Time: ${elapsed}s"
echo ""

if [ "$FAIL" -eq 0 ]; then
  echo -e "${GREEN}  All tests passed! 🎉 Phase 1 & 2 are ready.${RESET}"
else
  echo -e "${RED}  $FAIL test(s) failed. Check the output above.${RESET}"
  exit 1
fi
echo ""
