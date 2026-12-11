{
  const _sql = /* sql */ `
SELECT
  users.id,
  users.name,
  COUNT(orders.id) AS completed_orders
FROM users
LEFT JOIN orders
  ON orders.user_id = users.id
  AND orders.status = 'completed'
WHERE users.active = TRUE
GROUP BY users.id, users.name
ORDER BY completed_orders DESC, users.name
LIMIT 10;
`;

  const _yaml = /* yaml */ `
YAML Specifications:
- YAML 1.2:
  - Revision 1.2.2  # Oct  1, 2021  (About this version)
  - Revision 1.2.1  # Oct  1, 2009
  - Revision 1.2.0  # Jul 21, 2009
- YAML 1.1          # Jan 18, 2005
- YAML 1.0          # Jan 29, 2004

YAML Web Sites:
  YAML Information:   yaml.info         # Learn about YAML!
  YAML Playground:    play.yaml.com     # Try many YAMLs!
  Schema your YAML:   yamlschema.org    # Define more with less!
  Program in YAML:    yamlscript.org    # Code is Data!
  YAML Test Matrix:   matrix.yaml.info  # Compare YAMLs!
  The YAML Company:   yaml.com          # We Support YAML!

Example Project:
  name: greeting-service
  environments:
    - name: development
      log_level: debug
      port: 3000
    - name: production
      log_level: info
      port: 8080
  features:
    greeting: true
    metrics: false
`;

  const _rust = /* rust */ `
fn greeting(name: &str, language: &str) -> String {
    format!("Hello, {}! Welcome to {}.", name, language)
}

fn main() {
    let names = ["Ada", "Grace", "Linus"];
    let messages: Vec<String> = names
        .iter()
        .map(|name| greeting(name, "Rust"))
        .collect();

    for (index, message) in messages.iter().enumerate() {
        println!("{}. {}", index + 1, message);
    }
}
`;

  const _pascal = /* pascal */ `
program Greeting;

const
  GuestCount = 3;
  Guests: array[1..GuestCount] of string = ('Ada', 'Grace', 'Niklaus');

var
  Index: Integer;

function GreetingFor(const Name: string): string;
begin
  GreetingFor := 'Hello, ' + Name + '! Welcome to Pascal.';
end;

begin
  for Index := 1 to GuestCount do
    WriteLn(Index, '. ', GreetingFor(Guests[Index]));

  WriteLn('Guests greeted: ', GuestCount);
end.
`;

  const _ruby = /* ruby */ `
def greeting(name, language: "Ruby")
  "Hello, #{name}! Welcome to #{language}."
end

guests = ["Ada", "Grace", "Yukihiro"]
messages = guests.map { |name| greeting(name) }

messages.each_with_index do |message, index|
  puts "#{index + 1}. #{message}"
end

puts "Guests greeted: #{messages.length}"
`;

  const _c = /* c */ `
#include <stdio.h>

typedef struct {
  const char *name;
  const char *language;
} Guest;

static void greet(const Guest *guest, int index) {
  printf("%d. Hello, %s! Welcome to %s.\\n",
         index + 1,
         guest->name,
         guest->language);
}

int main(void) {
  const Guest guests[] = {
    {"Ada", "C"},
    {"Grace", "C"},
    {"Dennis", "C"}
  };
  const size_t guest_count = sizeof(guests) / sizeof(guests[0]);

  for (size_t index = 0; index < guest_count; index++) {
    greet(&guests[index], (int)index);
  }

  printf("Guests greeted: %zu\\n", guest_count);
  return 0;
}
`;

  const _markdown = /* markdown */ `
# Greeting Service

This example shows a **Markdown** document with common formatting.

## Supported Guests

| Name | Language |
| --- | --- |
| Ada | C |
| Grace | C |
| Dennis | C |

## How to Run

1. Build the application.
2. Start the greeting service.
3. Visit [the local page](https://example.com/greetings).

\`\`\`sh
make build
./greeting-service
\`\`\`

> The service prints one greeting for each guest.

For details, see the \`README.md\` file.
`;

  const _svelte = /* svelte */ `
<script lang="ts">
  type Guest = {
    name: string;
    language: string;
  };

  const guests: Guest[] = [
    { name: "Ada", language: "Svelte" },
    { name: "Grace", language: "Svelte" },
    { name: "Rich", language: "Svelte" },
  ];

  function greeting(guest: Guest): string {
    return \`Hello, \${guest.name}! Welcome to \${guest.language}.\`;
  }
</script>

<svelte:head>
  <title>Guest Greetings</title>
  <meta name="description" content="A greeting for every guest" />
</svelte:head>

<main>
  <h1>Welcome, guests!</h1>
  <ul>
    {#each guests as guest, index (guest.name)}
      <li>
        <span>{index + 1}.</span>
        <strong>{greeting(guest)}</strong>
      </li>
    {/each}
  </ul>
</main>

<style>
  main {
    max-width: 40rem;
    margin: 2rem auto;
    font-family: system-ui, sans-serif;
  }

  li {
    display: flex;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }
</style>
`;

  const _go = /* go */ `
package main

import (
	"fmt"
	"strings"
)

type Guest struct {
	Name     string
	Language string
}

func greeting(guest Guest) string {
	return fmt.Sprintf("Hello, %s! Welcome to %s.", guest.Name, guest.Language)
}

func main() {
	guests := []Guest{
		{Name: "Ada", Language: "Go"},
		{Name: "Grace", Language: "Go"},
		{Name: "Rob", Language: "Go"},
	}

	messages := make([]string, 0, len(guests))
	for _, guest := range guests {
		messages = append(messages, greeting(guest))
	}

	fmt.Println(strings.Join(messages, "\n"))
	fmt.Printf("Guests greeted: %d\n", len(messages))
}
`;

  const _cpp = /* cpp */ `
#include <iostream>
#include <string>
#include <vector>

struct Guest {
  std::string name;
  std::string language;
};

std::string greeting(const Guest& guest) {
  return "Hello, " + guest.name + "! Welcome to " + guest.language + ".";
}

int main() {
  const std::vector<Guest> guests = {
    {"Ada", "C++"},
    {"Grace", "C++"},
    {"Bjarne", "C++"}
  };

  for (std::size_t index = 0; index < guests.size(); ++index) {
    std::cout << index + 1 << ". " << greeting(guests[index]) << '\n';
  }

  std::cout << "Guests greeted: " << guests.size() << '\n';
  return 0;
}
`;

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

  const _javascript = /* javascript */ `
const guests = [
  { name: "Ada", language: "JavaScript" },
  { name: "Grace", language: "JavaScript" },
  { name: "Brendan", language: "JavaScript" },
];

function greeting(guest) {
  return \`Hello, \${guest.name}! Welcome to \${guest.language}.\`;
}

const messages = guests.map((guest, index) => {
  return \`\${index + 1}. \${greeting(guest)}\`;
});

for (const message of messages) {
  console.log(message);
}

console.log(\`Guests greeted: \${messages.length}\`);
`;

  const _typescript = /* typescript */ `
type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript" },
  { name: "Grace", language: "TypeScript" },
  { name: "Anders", language: "TypeScript" },
];

function greeting(guest: Guest): string {
  return \`Hello, \${guest.name}! Welcome to \${guest.language}.\`;
}

const messages = guests.map(
  (guest, index): string => \`\${index + 1}. \${greeting(guest)}\`,
);

for (const message of messages) {
  console.log(message);
}

console.log(\`Guests greeted: \${messages.length}\`);
`;

  const _css = /* css */ `
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
  --accent: #6d5dfc;
  --surface: #f5f5f7;
}

.greeting-card {
  display: grid;
  gap: 1rem;
  max-width: 36rem;
  margin: 2rem auto;
  padding: 1.5rem;
  color: #242424;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
  border-radius: 0.75rem;
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 12%);
}

.greeting-card h1 {
  margin: 0;
  color: var(--accent);
  font-size: clamp(1.5rem, 4vw, 2.25rem);
}

.greeting-card li {
  padding-block: 0.5rem;
}

@media (prefers-reduced-motion: no-preference) {
  .greeting-card {
    transition: transform 160ms ease;
  }

  .greeting-card:hover {
    transform: translateY(-0.2rem);
  }
}
`;

  function _fetchData() {
    // Implementation here
    const _foo = 12;
  }
}
