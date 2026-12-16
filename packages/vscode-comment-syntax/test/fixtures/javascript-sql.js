const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}
const _sql = /* sql */ `
SELECT
  users.id,
  users.name,
  COUNT(orders.id) AS completed_orders
FROM users
LEFT JOIN orders
  ON orders.user_id = users.id
  AND orders.status = 'completed'
WHERE users.acti  ve = TRUE
GROUP BY users.id, users.name
ORDER BY completed_orders DESC, users.name
LIMIT 10;
`;

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);

export {};
