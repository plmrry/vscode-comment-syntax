type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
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

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
