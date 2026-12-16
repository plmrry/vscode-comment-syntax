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
const _javascript = /* javascript */ `
const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
