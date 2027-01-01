import { join } from 'node:path';
import { loadContent } from '$lib/core/content';

export async function load() {
  return loadContent(join(process.cwd(), 'content'));
}
