const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}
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

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);

export {};
