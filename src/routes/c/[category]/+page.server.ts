import { join } from 'node:path';
import { error } from '@sveltejs/kit';
import { loadContent } from '$lib/core/content';

export async function entries() {
  const content = await loadContent(join(process.cwd(), 'content'));
  return content.categories.filter((category) => !category.url).map((category) => ({ category: category.id }));
}

export async function load({ params }) {
  const content = await loadContent(join(process.cwd(), 'content'));
  const category = content.categories.find((entry) => entry.id === params.category);
  if (!category || category.url) error(404, 'Category not found');
  return {
    category,
    items: content.items.filter((item) => item.category === category.id)
  };
}
