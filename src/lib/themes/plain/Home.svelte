<script lang="ts">
  import type { Category, Profile } from '../../core/content';
  let { profile, categories }: { profile: Profile; categories: Category[] } = $props();
</script>

<section class="hero">
  <p class="eyebrow">Simple view</p>
  <h1>{profile.name}</h1>
  <p class="tagline">{profile.tagline}</p>
  <p>{profile.location}</p>
  <p><a href="/resources/Resume%20v8%20-%20Sebastian%20Barry.pdf" target="_blank" rel="noreferrer">View résumé (PDF)</a></p>
</section>

<section>
  <h2>Explore</h2>
  <div class="grid">
    {#each categories as category}
      {#if category.url}
        <a href={category.url} rel="noreferrer" target="_blank">{category.title}</a>
      {:else}
        <a href={`/c/${category.id}/`}>{category.title}</a>
      {/if}
    {/each}
  </div>
</section>

<section>
  <h2>Skills</h2>
  {#each Object.entries(profile.skills) as [group, skills]}
    <h3>{group.replace('_', ' ')}</h3>
    <p>{skills.join(', ')}</p>
  {/each}
</section>

<section>
  <h2>Education</h2>
  <p>{profile.education}</p>
</section>

<style>
  section { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
  .hero { padding-top: 4rem; }
  .eyebrow { text-transform: uppercase; letter-spacing: .12em; font-weight: 700; color: #0b5f55; }
  h1 { font-size: clamp(2.5rem, 8vw, 6rem); line-height: .95; margin: 0; }
  .tagline { font-size: clamp(1.25rem, 3vw, 2rem); max-width: 48rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: .75rem; }
  .grid a { border: 1px solid #9caa9f; background: #fffdf8; padding: 1rem; border-radius: .5rem; font-weight: 700; text-decoration: none; }
  h3 { text-transform: capitalize; margin-bottom: .25rem; }
  h3 + p { margin-top: 0; }
</style>
