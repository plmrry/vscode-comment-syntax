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
const _css = /* css */ `
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
  --accent: #6d5dfc;
  --surface: #f5f5f7;
}

.greeting-card {
  display: grid;
  gap: 1rem;
  max-width: 36rem;
  margin: 2rem auto;
  padding: 1.5rem;
  color: #242424;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
  border-radius: 0.75rem;
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 12%);
}

.greeting-card h1 {
  margin: 0;
  color: var(--accent);
  font-size: clamp(1.5rem, 4vw, 2.25rem);
}

.greeting-card li {
  padding-block: 0.5rem;
}

@media (prefers-reduced-motion: no-preference) {
  .greeting-card {
    transition: transform 160ms ease;
  }

  .greeting-card:hover {
    transform: translateY(-0.2rem);
  }
}
`;

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
