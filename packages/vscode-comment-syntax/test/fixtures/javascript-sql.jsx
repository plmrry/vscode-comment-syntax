const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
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
