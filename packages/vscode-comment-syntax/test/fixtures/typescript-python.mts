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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
