const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
];
const _python = /* python */ `
from dataclasses import dataclass

@dataclass(frozen=True)
class Guest:
    name: str
    language: str


def greeting(guest: Guest) -> str:
    return f"Hello, {guest.name}! Welcome to {guest.language}."


guests = [
    Guest("Ada", "Python"),
    Guest("Grace", "Python"),
    Guest("Guido", "Python"),
]

for index, guest in enumerate(guests, start=1):
    print(f"{index}. {greeting(guest)}")

print(f"Guests greeted: {len(guests)}")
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
