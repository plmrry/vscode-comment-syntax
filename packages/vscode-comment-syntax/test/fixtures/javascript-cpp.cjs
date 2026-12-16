const guests = [
  { name: "Ada", language: "JavaScript CommonJS" },
  { name: "Grace", language: "JavaScript CommonJS" },
  { name: "Brendan", language: "JavaScript CommonJS" },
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

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuestList(items) {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

module.exports = { formatGuestList, guests };
