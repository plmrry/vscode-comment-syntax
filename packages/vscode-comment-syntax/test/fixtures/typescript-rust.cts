type Guest = {
  name: string;
  language: string;
};

const guests: Guest[] = [
  { name: "Ada", language: "TypeScript CommonJS" },
  { name: "Grace", language: "TypeScript CommonJS" },
  { name: "Anders", language: "TypeScript CommonJS" },
];
const _rust = /* rust */ `
fn greeting(name: &str, language: &str) -> String {
    format!("Hello, {}! Welcome to {}.", name, language)
}

fn main() {
    let names = ["Ada", "Grace", "Linus"];
    let messages: Vec<String> = names
        .iter()
        .map(|name| greeting(name, "Rust"))
        .collect();

    for (index, message) in messages.iter().enumerate() {
        println!("{}. {}", index + 1, message);
    }
}
`;

function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

function formatGuests(items: readonly Guest[]): string[] {
  return items.map((guest, index) => `${index + 1}. ${greeting(guest)}`);
}

export = formatGuests(guests);
