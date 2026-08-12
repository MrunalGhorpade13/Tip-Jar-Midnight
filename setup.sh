#!/usr/bin/env bash
# setup.sh — Private Tip Jar bootstrap for Ubuntu
# Run once after cloning the repo on your Ubuntu machine.
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
RED='\033[0;31m'
RESET='\033[0m'

echo -e "${BOLD}=== Private Tip Jar — Ubuntu Setup ===${RESET}"
echo ""

# ── 1. Node.js version check ─────────────────────────────────────────────────
NODE_VERSION=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1 || echo "0")
if [ "$NODE_VERSION" -lt 18 ]; then
  echo -e "${RED}✗ Node.js 18+ required. Current: $(node -v 2>/dev/null || echo 'not found')${RESET}"
  echo "  Install via: https://github.com/nvm-sh/nvm"
  exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${RESET}"

# ── 2. compact CLI check ──────────────────────────────────────────────────────
if command -v compact &>/dev/null; then
  echo -e "${GREEN}✓ compact CLI: $(compact --version 2>/dev/null || echo 'installed')${RESET}"
else
  echo -e "${YELLOW}⚠ compact CLI not found — installing...${RESET}"
  curl --proto '=https' --tlsv1.2 -LsSf \
    https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
  source ~/.bashrc
  compact update
  echo -e "${GREEN}✓ compact CLI installed${RESET}"
fi

# ── 3. Docker check ───────────────────────────────────────────────────────────
if command -v docker &>/dev/null && docker info &>/dev/null 2>&1; then
  echo -e "${GREEN}✓ Docker: $(docker --version)${RESET}"
else
  echo -e "${RED}✗ Docker not running or not installed.${RESET}"
  echo "  Ensure Docker Engine is installed and running on Ubuntu."
  exit 1
fi

# ── 4. npm install (all workspaces) ──────────────────────────────────────────
echo ""
echo -e "${BOLD}Installing npm dependencies...${RESET}"
npm install
echo -e "${GREEN}✓ npm install complete${RESET}"

# ── 5. Clone devnet if not present ───────────────────────────────────────────
DEVNET_DIR="$HOME/midnight-local-dev"
if [ ! -d "$DEVNET_DIR" ]; then
  echo ""
  echo -e "${BOLD}Cloning Midnight local devnet...${RESET}"
  git clone https://github.com/midnightntwrk/midnight-local-dev.git "$DEVNET_DIR"
  cd "$DEVNET_DIR" && npm install
  echo -e "${GREEN}✓ Devnet cloned to $DEVNET_DIR${RESET}"
else
  echo -e "${GREEN}✓ Devnet already at $DEVNET_DIR${RESET}"
fi

echo ""
echo -e "${BOLD}${GREEN}Setup complete!${RESET}"
echo ""
echo "Next steps:"
echo "  1. Start the devnet:  ./devnet.sh"
echo "  2. Compile contract:  ./compile.sh"
echo "  3. Deploy contract:   ./deploy.sh"
