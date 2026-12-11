#!/usr/bin/env bash
set -euo pipefail

guests=("Ada" "Grace" "Brian")
language="Bash"

greet() {
  local name="$1"
  printf 'Hello, %s! Welcome to %s.\n' "$name" "$language"
}

for index in "${!guests[@]}"; do
  printf '%d. ' "$((index + 1))"
  greet "${guests[$index]}"
done

printf 'Guests greeted: %d\n' "${#guests[@]}"
