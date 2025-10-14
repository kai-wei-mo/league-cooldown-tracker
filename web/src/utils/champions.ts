export interface ChampionOption {
  id: number;
  name: string;
}

export function buildChampionList(
  nameToId: Record<string, number>,
): ChampionOption[] {
  return Object.entries(nameToId)
    .filter(
      ([name, id]) =>
        name !== "None" &&
        id >= 0 &&
        !name.startsWith("Doom Bot"),
    )
    .map(([name, id]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
