const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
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

function GuestList() {
  return (
    <main>
      <h1>Guest greetings</h1>
      <ul>
        {guests.map((guest) => (
          <li key={guest.id}>
            Hello, {guest.name}! Welcome to {guest.language}.
          </li>
        ))}
      </ul>
    </main>
  );
}

export default GuestList;
