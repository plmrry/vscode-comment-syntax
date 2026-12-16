import process from "node:process";

const guests = [
  { name: "Ada", language: "JavaScript ESM" },
  { name: "Grace", language: "JavaScript ESM" },
  { name: "Brendan", language: "JavaScript ESM" },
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

const greeting = ({ name, language }) =>
  `Hello, ${name}! Welcome to ${language}.`;

for (const [index, guest] of guests.entries()) {
  process.stdout.write(`${index + 1}. ${greeting(guest)}\n`);
}

export { guests, greeting };
