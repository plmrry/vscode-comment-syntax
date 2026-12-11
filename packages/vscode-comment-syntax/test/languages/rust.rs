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
