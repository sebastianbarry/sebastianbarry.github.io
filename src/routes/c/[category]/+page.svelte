<script lang="ts">
  import ThemeView from '$lib/core/ThemeView.svelte';
  let { data } = $props();
</script>

<ThemeView kind="category" category={data.category} items={data.items} />
