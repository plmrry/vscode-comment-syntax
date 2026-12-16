type Guest = {
  id: string;
  name: string;
  language: string;
};

const guests: Guest[] = [
  { id: "ada", name: "Ada", language: "TypeScript TSX" },
  { id: "grace", name: "Grace", language: "TypeScript TSX" },
  { id: "anders", name: "Anders", language: "TypeScript TSX" },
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

function GuestCard(props: { guest: Guest; index: number }) {
  return (
    <article data-language={props.guest.language}>
      <h2>
        {props.index + 1}. {props.guest.name}
      </h2>
      <p>Welcome to {props.guest.language}.</p>
    </article>
  );
}

export default function GuestGallery() {
  return (
    <section aria-label="Guest greetings">
      {guests.map((guest, index) => (
        <GuestCard key={guest.id} guest={guest} index={index} />
      ))}
    </section>
  );
}
