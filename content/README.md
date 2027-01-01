# Adding content

1. Copy `_template/` to `<category>/<short-name>/`.
2. Fill in `index.md`. Put images and audio in the same folder.
3. Run `npm run dev`. A mistake should fail with the file and field named.

Categories are listed in `categories.yaml`. Profile and skills are in `profile.yaml`, character lines in `npcs.yaml`.
Set `draft: true` to hide an item. Folders starting with `_` are ignored.
