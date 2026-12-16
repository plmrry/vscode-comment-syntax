const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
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

function GuestList() {
  return (
    <main>
      <h1>Guest greetings</h1>
      <ul>
        {guests.map((guest) => (
          <li key={guest.id}>
            Hello, {guest.name}! Welcome to {guest.language}.
          </li>
        ))}
      </ul>
    </main>
  );
}

export default GuestList;
