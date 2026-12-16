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
/** INSERT_HERE **/

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
