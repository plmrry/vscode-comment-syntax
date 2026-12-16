import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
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

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
