<script lang="ts">
  import { onMount } from 'svelte';
  import { themes, themeOptions } from './theme-registry';
  import { selectTheme } from './theme-selection';
  import type { Category, Item, Profile } from './content';

  let {
    kind,
    profile,
    categories,
    category,
    item,
    items
  }: {
    kind: 'home' | 'category' | 'item';
    profile?: Profile;
    categories?: Category[];
    category?: Category;
    item?: Item;
    items?: Item[];
  } = $props();

  let themeId = $state('plain');
  let selected = $derived(themes[themeId] ?? themes.plain);
  let Home = $derived(selected.Home);
  let CategoryView = $derived(selected.Category);
  let ItemView = $derived(selected.Item);

  onMount(() => {
    const query = new URLSearchParams(window.location.search).get('theme');
    const saved = window.localStorage.getItem('portfolio-theme');
    themeId = selectTheme(query, saved, themeOptions);
    window.localStorage.setItem('portfolio-theme', themeId);
  });
</script>

{#if kind === 'home'}
  <Home {profile} {categories} />
{:else if kind === 'category'}
  <CategoryView {category} {items} />
{:else}
  <ItemView {category} {item} />
{/if}
