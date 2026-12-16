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
const _go = /* go */ `
package main

import (
	"fmt"
	"strings"
)

type Guest struct {
	Name     string
	Language string
}

func greeting(guest Guest) string {
	return fmt.Sprintf("Hello, %s! Welcome to %s.", guest.Name, guest.Language)
}

func main() {
	guests := []Guest{
		{Name: "Ada", Language: "Go"},
		{Name: "Grace", Language: "Go"},
		{Name: "Rob", Language: "Go"},
	}

	messages := make([]string, 0, len(guests))
	for _, guest := range guests {
		messages = append(messages, greeting(guest))
	}

	fmt.Println(strings.Join(messages, "\\n"))
	fmt.Printf("Guests greeted: %d\\n", len(messages))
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
