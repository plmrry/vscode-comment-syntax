const guests = [
  { name: "Ada", language: "JavaScript CommonJS" },
  { name: "Grace", language: "JavaScript CommonJS" },
  { name: "Brendan", language: "JavaScript CommonJS" },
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

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuestList(items) {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

module.exports = { formatGuestList, guests };
