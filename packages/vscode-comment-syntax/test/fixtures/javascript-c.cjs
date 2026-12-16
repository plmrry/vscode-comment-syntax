const guests = [
  { name: "Ada", language: "JavaScript CommonJS" },
  { name: "Grace", language: "JavaScript CommonJS" },
  { name: "Brendan", language: "JavaScript CommonJS" },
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

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuestList(items) {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

module.exports = { formatGuestList, guests };
