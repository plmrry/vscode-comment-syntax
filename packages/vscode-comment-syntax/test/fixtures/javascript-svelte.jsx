const guests = [
  { id: "ada", language: "JavaScript JSX", name: "Ada" },
  { id: "grace", language: "JavaScript JSX", name: "Grace" },
  { id: "brendan", language: "JavaScript JSX", name: "Brendan" },
];
const _svelte = /* svelte */ `
<script lang="ts">
  type Guest = {
    name: string;
    language: string;
  };

  const guests: Guest[] = [
    { name: "Ada", language: "Svelte" },
    { name: "Grace", language: "Svelte" },
    { name: "Rich", language: "Svelte" },
  ];

  function greeting(guest: Guest): string {
    return \`Hello, \${guest.name}! Welcome to \${guest.language}.\`;
  }
</script>

<svelte:head>
  <title>Guest Greetings</title>
  <meta name="description" content="A greeting for every guest" />
</svelte:head>

<main>
  <h1>Welcome, guests!</h1>
  <ul>
    {#each guests as guest, index (guest.name)}
      <li>
        <span>{index + 1}.</span>
        <strong>{greeting(guest)}</strong>
      </li>
    {/each}
  </ul>
</main>

<style>
  main {
    max-width: 40rem;
    margin: 2rem auto;
    font-family: system-ui, sans-serif;
  }

  li {
    display: flex;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }
</style>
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
