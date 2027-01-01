import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';
import { parse } from 'yaml';
import { z } from 'zod';

const categorySchema = z.object({
  id: z.string(),
  title: z.string(),
  building: z.string().optional(),
  url: z.string().url().optional(),
  subcategories: z.array(z.string()).optional()
});

const profileSchema = z.object({
  name: z.string(),
  location: z.string(),
  tagline: z.string(),
  skills: z.object({
    languages: z.array(z.string()),
    data_devops: z.array(z.string()),
    design: z.array(z.string())
  }),
  education: z.string()
});

const npcSchema = z.object({
  id: z.string(),
  name: z.string(),
  lines: z.array(z.string())
});

const itemFrontmatterSchema = z.object({
  title: z.string(),
  summary: z.string(),
  date: z.string(),
  end: z.string().nullable().optional(),
  tags: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  images: z.array(z.object({ file: z.string(), alt: z.string() })).default([]),
  links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  draft: z.boolean().default(false)
});

export type Category = z.infer<typeof categorySchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Npc = z.infer<typeof npcSchema>;
export type Item = z.infer<typeof itemFrontmatterSchema> & {
  id: string;
  category: string;
  body: string;
  sourcePath: string;
};
export type Content = {
  categories: Category[];
  profile: Profile;
  npcs: Npc[];
  items: Item[];
};

export class ContentError extends Error {
  constructor(file: string, field: string, message: string) {
    super(`${file}: ${field}: ${message}`);
    this.name = 'ContentError';
  }
}

function parseYaml(file: string, source: string): unknown {
  try {
    return parse(source);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid YAML';
    throw new ContentError(file, 'yaml', message);
  }
}

function validate<T>(schema: z.ZodType<T>, file: string, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue?.path.length ? issue.path.join('.') : 'value';
  throw new ContentError(file, field, issue?.message ?? 'Invalid value');
}

async function readYaml(file: string): Promise<unknown> {
  const source = await readFile(file, 'utf8');
  return parseYaml(file, source);
}

async function loadItems(root: string, categories: Category[]): Promise<Item[]> {
  const items: Item[] = [];
  for (const category of categories) {
    const categoryDir = join(root, category.id);
    let entries: string[];
    try {
      entries = await readdir(categoryDir);
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.startsWith('_') || entry.startsWith('.')) continue;
      const sourcePath = join(categoryDir, entry, 'index.md');
      let source: string;
      try {
        source = await readFile(sourcePath, 'utf8');
      } catch {
        continue;
      }
      const parsed = matter(source);
      const frontmatter = validate(itemFrontmatterSchema, sourcePath, parsed.data);
      if (frontmatter.draft) continue;
      items.push({
        ...frontmatter,
        id: entry,
        category: category.id,
        body: parsed.content.trim(),
        sourcePath
      });
    }
  }
  return items;
}

export async function loadContent(root: string): Promise<Content> {
  const categoriesFile = join(root, 'categories.yaml');
  const profileFile = join(root, 'profile.yaml');
  const npcsFile = join(root, 'npcs.yaml');
  const categories = validate(z.array(categorySchema), categoriesFile, await readYaml(categoriesFile));
  const profile = validate(profileSchema, profileFile, await readYaml(profileFile));
  const npcs = validate(z.array(npcSchema), npcsFile, await readYaml(npcsFile));
  const items = await loadItems(root, categories);
  return { categories, profile, npcs, items };
}
