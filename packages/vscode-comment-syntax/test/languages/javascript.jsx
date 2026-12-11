const guests = [
  { id: "ada", name: "Ada", language: "JavaScript JSX" },
  { id: "grace", name: "Grace", language: "JavaScript JSX" },
  { id: "brendan", name: "Brendan", language: "JavaScript JSX" },
];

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
