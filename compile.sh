#!/usr/bin/env bash
# compile.sh — Compile tipjar.compact using the Midnight compact CLI
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
RED='\033[0;31m'
RESET='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONTRACT_SRC="$SCRIPT_DIR/contract/src/tipjar.compact"
OUTPUT_DIR="$SCRIPT_DIR/contract/managed"

echo -e "${BOLD}=== Compiling tipjar.compact ===${RESET}"
echo ""

# Check compact CLI is available
if ! command -v compact &>/dev/null; then
  echo -e "${RED}✗ compact CLI not found. Run ./setup.sh first.${RESET}"
  exit 1
fi

echo "  Source: $CONTRACT_SRC"
echo "  Output: $OUTPUT_DIR"
echo ""

# Create output dir if needed
mkdir -p "$OUTPUT_DIR"

# Compile
compact compile "$CONTRACT_SRC" --output "$OUTPUT_DIR"

echo ""
echo -e "${GREEN}✓ Contract compiled successfully!${RESET}"
echo ""
echo "Generated artifacts:"
ls -lh "$OUTPUT_DIR/tipjar/" 2>/dev/null || ls -lh "$OUTPUT_DIR/"
echo ""
echo "Ready to deploy — run: ./deploy.sh"
