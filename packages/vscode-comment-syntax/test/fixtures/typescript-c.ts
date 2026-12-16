{
  type Guest = {
    language: string;
    name: string;
  };

  const guests: Guest[] = [
    { language: "TypeScript", name: "Ada" },
    { language: "TypeScript", name: "Grace" },
    { language: "TypeScript", name: "Anders" },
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

  function greeting(guest: Guest): string {
    return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
  }

  const messages = guests.map(
    (guest, index): string => `${index + 1}. ${greeting(guest)}`,
  );

  for (const message of messages) {
    console.log(message);
  }

  console.log(`Guests greeted: ${messages.length}`);
}
