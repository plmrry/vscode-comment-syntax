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
const _ruby = /* ruby */ `
def greeting(name, language: "Ruby")
  "Hello, #{name}! Welcome to #{language}."
end

guests = ["Ada", "Grace", "Yukihiro"]
messages = guests.map { |name| greeting(name) }

messages.each_with_index do |message, index|
  puts "#{index + 1}. #{message}"
end

puts "Guests greeted: #{messages.length}"
`;

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
