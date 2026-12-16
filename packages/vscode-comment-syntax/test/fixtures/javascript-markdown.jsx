const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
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
