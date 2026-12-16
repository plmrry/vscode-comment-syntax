import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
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

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
