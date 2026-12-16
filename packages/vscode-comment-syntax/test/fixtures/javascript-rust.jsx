const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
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

function GuestList() {
  return (
    <main>
      <h1>Guest greetings</h1>
      <ul>
        {guests.map((guest) => (
          <li key={guest.id}>
            Hello, {guest.name}! Welcome to {guest.language}.
          </li>
        ))}
      </ul>
    </main>
  );
}

export default GuestList;
