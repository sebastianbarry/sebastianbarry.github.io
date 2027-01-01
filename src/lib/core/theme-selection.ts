export type ThemeOption = {
  id: string;
  playable: boolean;
};

export function selectTheme(
  queryTheme: string | null,
  savedTheme: string | null,
  themes: ThemeOption[],
  random: () => number = Math.random
): string {
  const knownIds = new Set(themes.map((theme) => theme.id));
  if (queryTheme && knownIds.has(queryTheme)) return queryTheme;
  if (savedTheme && knownIds.has(savedTheme)) return savedTheme;
  const playable = themes.filter((theme) => theme.playable && theme.id !== 'plain');
  if (!playable.length) return 'plain';
  const index = Math.min(Math.floor(random() * playable.length), playable.length - 1);
  return playable[index]?.id ?? 'plain';
}
