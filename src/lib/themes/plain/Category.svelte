<script lang="ts">
  import type { Category, Item } from '../../core/content';
  let { category, items }: { category: Category; items: Item[] } = $props();
</script>

<main>
  <a href="/">← Simple view</a>
  <h1>{category.title}</h1>
  {#if category.url}
    <p><a href={category.url} target="_blank" rel="noreferrer">Open {category.title}</a></p>
  {:else if items.length}
    <ul>
      {#each items as item}
        <li><a href={`/c/${category.id}/${item.id}/`}>{item.title}</a><p>{item.summary}</p></li>
      {/each}
    </ul>
  {:else}
    <p>No published items yet.</p>
  {/if}
</main>

<style>
  main { max-width: 72rem; margin: 0 auto; padding: 2rem 1.5rem; }
  ul { list-style: none; padding: 0; display: grid; gap: 1rem; }
  li { border: 1px solid #9caa9f; background: #fffdf8; padding: 1rem; border-radius: .5rem; }
  li a { font-size: 1.25rem; font-weight: 700; }
  li p { margin-bottom: 0; }
</style>
