<script lang="ts">
  import ThemeView from '$lib/core/ThemeView.svelte';
  let { data } = $props();
</script>

<ThemeView kind="item" category={data.category} item={data.item} />
