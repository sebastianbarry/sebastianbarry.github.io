import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const source = join(process.cwd(), 'content');
const destination = join(process.cwd(), 'static', 'content');

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, {
  recursive: true,
  filter: (path) => !path.endsWith('.md') && !path.endsWith('.yaml') && !path.endsWith('.yml')
});
