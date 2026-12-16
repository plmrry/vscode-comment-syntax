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
