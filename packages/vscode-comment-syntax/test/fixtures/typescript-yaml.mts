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
const _yaml = /* yaml */ `
YAML Specifications:
  - YAML 1.2:
      - Revision 1.2.2 # Oct  1, 2021  (About this version)
      - Revision 1.2.1 # Oct  1, 2009
      - Revision 1.2.0 # Jul 21, 2009
  - YAML 1.1 # Jan 18, 2005
  - YAML 1.0 # Jan 29, 2004

YAML Web Sites:
  YAML Information: yaml.info # Learn about YAML!
  YAML Playground: play.yaml.com # Try many YAMLs!
  Schema your YAML: yamlschema.org # Define more with less!
  Program in YAML: yamlscript.org # Code is Data!
  YAML Test Matrix: matrix.yaml.info # Compare YAMLs!
  The YAML Company: yaml.com # We Support YAML!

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

export function greeting(guest: Guest): string {
  return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
}

export const guestCount = guests.length;
export default guests.map(greeting);
