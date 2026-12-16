const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
];
/** INSERT_HERE **/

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
