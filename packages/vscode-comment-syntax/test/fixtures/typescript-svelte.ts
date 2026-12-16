{
  type Guest = {
    language: string;
    name: string;
  };

  const guests: Guest[] = [
    { language: "TypeScript", name: "Ada" },
    { language: "TypeScript", name: "Grace" },
    { language: "TypeScript", name: "Anders" },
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

  function greeting(guest: Guest): string {
    return `Hello, ${guest.name}! Welcome to ${guest.language}.`;
  }

  const messages = guests.map(
    (guest, index): string => `${index + 1}. ${greeting(guest)}`,
  );

  for (const message of messages) {
    console.log(message);
  }

  console.log(`Guests greeted: ${messages.length}`);
}
