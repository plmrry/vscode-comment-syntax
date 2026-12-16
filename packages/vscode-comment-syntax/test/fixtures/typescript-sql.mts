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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
