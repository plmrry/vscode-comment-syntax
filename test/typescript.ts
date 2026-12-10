{
  const _sql = /* sql */ `
SELECT
  users.id,
  users.name,
  COUNT(orders.id) AS completed_orders
FROM users
LEFT JOIN orders
  ON orders.user_id = users.id
  AND orders.status = 'completed'
WHERE users.active = TRUE
GROUP BY users.id, users.name
ORDER BY completed_orders DESC, users.name
LIMIT 10;
`;

  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj
  // aslkfjslafjkslfjaklsdfj

  const _yaml = /* yaml */ `
YAML Specifications:
- YAML 1.2:
  - Revision 1.2.2  # Oct  1, 2021  (About this version)
  - Revision 1.2.1  # Oct  1, 2009
  - Revision 1.2.0  # Jul 21, 2009
- YAML 1.1          # Jan 18, 2005
- YAML 1.0          # Jan 29, 2004

YAML Web Sites:
  YAML Information:   yaml.info         # Learn about YAML!
  YAML Playground:    play.yaml.com     # Try many YAMLs!
  Schema your YAML:   yamlschema.org    # Define more with less!
  Program in YAML:    yamlscript.org    # Code is Data!
  YAML Test Matrix:   matrix.yaml.info  # Compare YAMLs!
  The YAML Company:   yaml.com          # We Support YAML!

Example Project:
  name: greeting-service
  environments:
    - name: development
      log_level: debug
      port: 3000
    - name: production
      log_level: info
      port: 8080
  features:
    greeting: true
    metrics: false
`;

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

  const _pascal = /* pascal */ `
program Greeting;

const
  GuestCount = 3;
  Guests: array[1..GuestCount] of string = ('Ada', 'Grace', 'Niklaus');

var
  Index: Integer;

function GreetingFor(const Name: string): string;
begin
  GreetingFor := 'Hello, ' + Name + '! Welcome to Pascal.';
end;

begin
  for Index := 1 to GuestCount do
    WriteLn(Index, '. ', GreetingFor(Guests[Index]));

  WriteLn('Guests greeted: ', GuestCount);
end.
`;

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

  function _fetchData() {
    // Implementation here
    const _foo = 12;
  }
}
