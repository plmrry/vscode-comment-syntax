const guests = [
  { language: "JavaScript", name: "Ada" },
  { language: "JavaScript", name: "Grace" },
  { language: "JavaScript", name: "Brendan" },
];

function greeting(guest) {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}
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

const messages = guests.map((guest, index) => {
  return `${index + 1}. ${greeting(guest)}`;
});

for (const message of messages) {
  console.log(message);
}

console.log(`Guests greeted: ${messages.length}`);

export {};
