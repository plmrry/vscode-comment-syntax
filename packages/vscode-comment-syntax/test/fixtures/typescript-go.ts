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
