import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
];
const _c = /* c */ `
#include <stdio.h>

typedef struct {
  const char *name;
  const char *language;
} Guest;

static void greet(const Guest *guest, int index) {
  printf("%d. Hello, %s! Welcome to %s.\\n",
         index + 1,
         guest->name,
         guest->language);
}

int main(void) {
  const Guest guests[] = {
    {"Ada", "C"},
    {"Grace", "C"},
    {"Dennis", "C"}
  };
  const size_t guest_count = sizeof(guests) / sizeof(guests[0]);

  for (size_t index = 0; index < guest_count; index++) {
    greet(&guests[index], (int)index);
  }

  printf("Guests greeted: %zu\\n", guest_count);
  return 0;
}
`;

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
