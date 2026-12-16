interface Guest {
  readonly id: string;
  readonly name: string;
  readonly language: string;
}

const guests: readonly Guest[] = [
  { id: "ada", name: "Ada", language: "TypeScript ESM" },
  { id: "grace", name: "Grace", language: "TypeScript ESM" },
  { id: "anders", name: "Anders", language: "TypeScript ESM" },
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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
