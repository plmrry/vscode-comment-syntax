const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}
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

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);

export {};
