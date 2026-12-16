const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}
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

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);

export {};
