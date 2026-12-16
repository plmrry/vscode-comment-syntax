import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
];
const _markdown = /* markdown */ `
# Greeting Service

This example shows a **Markdown** document with common formatting.

## Supported Guests

- Ada: C
- Grace: C
- Dennis: C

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

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
