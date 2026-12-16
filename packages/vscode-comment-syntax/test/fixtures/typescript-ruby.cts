type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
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

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
