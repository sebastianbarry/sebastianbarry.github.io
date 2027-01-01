<script lang="ts">
  import type { Category, Item } from '../../core/content';
  let { category, item }: { category: Category; item: Item } = $props();
</script>

<main>
  <a href={`/c/${category.id}/`}>← {category.title}</a>
  <h1>{item.title}</h1>
  <p>{item.summary}</p>
  <p>{item.date}{item.end ? ` – ${item.end}` : ''}</p>
  {#if item.skills.length}<p><strong>Skills:</strong> {item.skills.join(', ')}</p>{/if}
  {#if item.links.length}
    <ul>{#each item.links as link}<li><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>{/each}</ul>
  {/if}
  {#if item.images.length}
    {#each item.images as image}
      <img src={`/content/${category.id}/${item.id}/${image.file}`} alt={image.alt} />
    {/each}
  {/if}
  <article>{item.body}</article>
</main>

<style>
  main { max-width: 52rem; margin: 0 auto; padding: 2rem 1.5rem; }
  img { width: 100%; height: auto; border-radius: .5rem; }
  article { white-space: pre-wrap; line-height: 1.65; }
</style>
