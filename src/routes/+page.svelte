<script lang="ts">
  import ThemeView from '$lib/core/ThemeView.svelte';
  let { data } = $props();
</script>

<ThemeView kind="home" profile={data.profile} categories={data.categories} />
