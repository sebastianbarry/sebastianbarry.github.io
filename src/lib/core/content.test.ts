import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ContentError, loadContent } from './content';

const roots: string[] = [];

async function fixture(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-content-'));
  roots.push(root);
  await writeFile(join(root, 'categories.yaml'), '- { id: work, title: Work }\n');
  await writeFile(join(root, 'profile.yaml'), [
    'name: Test Person',
    'location: Test City',
    'tagline: Test tagline',
    'skills:',
    '  languages: [TypeScript]',
    '  data_devops: [Docker]',
    '  design: [Figma]',
    'education: Test education'
  ].join('\n'));
  await writeFile(join(root, 'npcs.yaml'), '- { id: guide, name: Guide, lines: [Hello] }\n');
  await mkdir(join(root, 'work', 'example'), { recursive: true });
  await writeFile(join(root, 'work', 'example', 'index.md'), [
    '---',
    'title: Example',
    'summary: Example summary',
    'date: 2024-01',
    'draft: false',
    '---',
    'Example body'
  ].join('\n'));
  return root;
}

afterEach(async () => {
  const { rm } = await import('node:fs/promises');
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

describe('loadContent', () => {
  it('loads and validates content', async () => {
    const content = await loadContent(await fixture());
    expect(content.profile.name).toBe('Test Person');
    expect(content.items[0]?.id).toBe('example');
    expect(content.items[0]?.body).toBe('Example body');
  });

  it('hides draft items', async () => {
    const root = await fixture();
    await writeFile(join(root, 'work', 'example', 'index.md'), [
      '---',
      'title: Draft',
      'summary: Draft summary',
      'date: 2024-01',
      'draft: true',
      '---',
      'Draft body'
    ].join('\n'));
    const content = await loadContent(root);
    expect(content.items).toHaveLength(0);
  });

  it('reports file and field for invalid content', async () => {
    const root = await fixture();
    await writeFile(join(root, 'work', 'example', 'index.md'), [
      '---',
      'title: 42',
      'summary: Invalid',
      'date: 2024-01',
      '---',
      'Body'
    ].join('\n'));
    await expect(loadContent(root)).rejects.toMatchObject({
      name: 'ContentError',
      message: expect.stringContaining('index.md: title:')
    });
  });
});
