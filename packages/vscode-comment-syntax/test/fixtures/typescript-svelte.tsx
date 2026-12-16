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
