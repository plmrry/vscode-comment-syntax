import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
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

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
