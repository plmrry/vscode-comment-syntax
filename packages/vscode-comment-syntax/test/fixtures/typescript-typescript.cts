type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
];
const _typescript = /* typescript */ `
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
}
`;

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
