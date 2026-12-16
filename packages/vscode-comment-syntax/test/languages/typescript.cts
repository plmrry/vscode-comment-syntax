type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
];
/** INSERT_HERE **/

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
