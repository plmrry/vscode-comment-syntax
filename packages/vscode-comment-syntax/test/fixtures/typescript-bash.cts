type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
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

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
