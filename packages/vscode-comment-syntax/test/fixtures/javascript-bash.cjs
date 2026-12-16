const guests = [
  { language: "JavaScript CommonJS", name: "Ada" },
  { language: "JavaScript CommonJS", name: "Grace" },
  { language: "JavaScript CommonJS", name: "Brendan" },
];
const _bash = /* bash */ `
#!/usr/bin/env bash
set -euo pipefail

guests=("Ada" "Grace" "Brian")
language="Bash"

greet() {
  local name="$1"
  printf 'Hello, %s! Welcome to %s.\\n' "$name" "$language"
}

for index in "\${!guests[@]}"; do
  printf '%d. ' "$((index + 1))"
  greet "\${guests[$index]}"
done

printf 'Guests greeted: %d\\n' "\${#guests[@]}"
`;

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuestList(items) {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

module.exports = { formatGuestList, guests };
