type Guest = {
  id: string;
  name: string;
  language: string;
};

const guests: Guest[] = [
  { id: "ada", name: "Ada", language: "TypeScript TSX" },
  { id: "grace", name: "Grace", language: "TypeScript TSX" },
  { id: "anders", name: "Anders", language: "TypeScript TSX" },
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

function GuestCard(props: { guest: Guest; index: number }) {
  return (
    <article data-language={props.guest.language}>
      <h2>
        {props.index + 1}. {props.guest.name}
      </h2>
      <p>Welcome to {props.guest.language}.</p>
    </article>
  );
}

export default function GuestGallery() {
  return (
    <section aria-label="Guest greetings">
      {guests.map((guest, index) => (
        <GuestCard key={guest.id} guest={guest} index={index} />
      ))}
    </section>
  );
}
