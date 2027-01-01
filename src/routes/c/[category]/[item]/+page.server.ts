import { join } from 'node:path';
import { error } from '@sveltejs/kit';
import { loadContent } from '$lib/core/content';

export async function entries() {
  const content = await loadContent(join(process.cwd(), 'content'));
  return content.items.map((item) => ({ category: item.category, item: item.id }));
}

export async function load({ params }) {
  const content = await loadContent(join(process.cwd(), 'content'));
  const category = content.categories.find((entry) => entry.id === params.category);
  const item = content.items.find((entry) => entry.category === params.category && entry.id === params.item);
  if (!category || !item) error(404, 'Item not found');
  return { category, item };
}
