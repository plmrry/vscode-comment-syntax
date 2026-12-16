interface Guest {
  readonly id: string;
  readonly name: string;
  readonly language: string;
}

const guests: readonly Guest[] = [
  { id: "ada", name: "Ada", language: "TypeScript ESM" },
  { id: "grace", name: "Grace", language: "TypeScript ESM" },
  { id: "anders", name: "Anders", language: "TypeScript ESM" },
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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
