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
const _cpp = /* cpp */ `
#include <iostream>
#include <string>
#include <vector>

struct Guest {
  std::string name;
  std::string language;
};

std::string greeting(const Guest& guest) {
  return "Hello, " + guest.name + "! Welcome to " + guest.language + ".";
}

int main() {
  const std::vector<Guest> guests = {
    {"Ada", "C++"},
    {"Grace", "C++"},
    {"Bjarne", "C++"}
  };

  for (std::size_t index = 0; index < guests.size(); ++index) {
    std::cout << index + 1 << ". " << greeting(guests[index]) << '\\n';
  }

  std::cout << "Guests greeted: " << guests.size() << '\\n';
  return 0;
}
`;

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
