<script lang="ts">
  let { profile, category, item }: { profile?: unknown; category?: unknown; item?: unknown } = $props();
</script>

<main>
  <p class="eyebrow">Town theme</p>
  <h1>Coming in Milestone 2</h1>
  <p>The 3D town is unfinished. Use Simple view to browse the portfolio.</p>
  <a href="/">Open Simple view</a>
</main>

<style>
  main { max-width: 52rem; margin: 0 auto; padding: 4rem 1.5rem; }
  .eyebrow { text-transform: uppercase; letter-spacing: .12em; font-weight: 700; color: #0b5f55; }
  h1 { font-size: clamp(2.25rem, 8vw, 5rem); }
</style>
