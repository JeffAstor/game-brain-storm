/** Lowercase kebab-case identifiers used for every entity id. */
export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isId(value: string): boolean {
  return ID_PATTERN.test(value);
}

/** Ids that occur more than once, in sorted order. */
export function duplicateIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates].sort();
}

export function checkIdShape(id: string, label: string, errors: string[]): void {
  if (!isId(id)) {
    errors.push(`${label} "${id}" must be a lowercase kebab-case id`);
  }
}

export function checkKnownId(
  id: string,
  label: string,
  known: ReadonlySet<string>,
  errors: string[],
): void {
  if (!known.has(id)) {
    errors.push(`${label} references unknown id "${id}"`);
  }
}
