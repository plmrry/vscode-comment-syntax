const guests = [
  { name: "Ada", language: "JavaScript" },
  { name: "Grace", language: "JavaScript" },
  { name: "Brendan", language: "JavaScript" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);
