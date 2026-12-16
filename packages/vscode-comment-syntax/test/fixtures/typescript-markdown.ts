{
  type Guest = {
    language: string;
    name: string;
  };

  const guests: Guest[] = [
    { language: "TypeScript", name: "Ada" },
    { language: "TypeScript", name: "Grace" },
    { language: "TypeScript", name: "Anders" },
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

  function greeting(guest: Guest): string {
    return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
  }

  const messages = guests.map(
    (guest, index): string => `${index + 1}. ${greeting(guest)}`,
  );

  for (const message of messages) {
    console.log(message);
  }

  console.log(`Guests greeted: ${messages.length}`);
}
