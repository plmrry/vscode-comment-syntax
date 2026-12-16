const guests = [
  { name: "Ada", language: "JavaScript CommonJS" },
  { name: "Grace", language: "JavaScript CommonJS" },
  { name: "Brendan", language: "JavaScript CommonJS" },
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

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuestList(items) {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

module.exports = { formatGuestList, guests };
