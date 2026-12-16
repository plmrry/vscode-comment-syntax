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
