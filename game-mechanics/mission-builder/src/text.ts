import { effectiveKey, entityName, type Binding, type Choice, type Runtime } from "./logic";

/** Fill `{slot}`, `{slot.id}`, `{slot.name}`, `{slot.to.name}`, `{slot.key.name}`. */
export function fillTemplate(template: string, runtime: Runtime, binding: Binding): string {
  const filled = template.replace(
    /\{([a-z][a-z0-9]*)(?:\.([a-z][a-z0-9.]*))?\}/g,
    (_match, slot: string, field: string | undefined) => {
      const id = binding[slot];
      if (!id) return "";
      return lookup(runtime, id, field);
    },
  );
  return filled.replace(/\s+/g, " ").replace(/\s+\./g, ".").trim();
}

function lookup(runtime: Runtime, id: string, field: string | undefined): string {
  if (!field || field === "name") return entityName(runtime, id);
  if (field === "id") return id;
  const link = runtime.index.links.get(id);
  if (link && field === "to") return link.to;
  if (link && field === "to.name") return entityName(runtime, link.to);
  if (link && (field === "key" || field === "key.name")) {
    const key = effectiveKey(runtime, link.id).key;
    if (!key) return "";
    return field === "key" ? key : entityName(runtime, key);
  }
  return entityName(runtime, id);
}

export function commandId(choice: Choice): string {
  const parts = [choice.action.verb];
  for (const slot of choice.action.slots) {
    const id = choice.binding[slot.name];
    if (id) parts.push(id);
  }
  return parts.join(" ");
}

export function commandProse(choice: Choice, runtime: Runtime): string {
  if (choice.action.templates?.prose) {
    return fillTemplate(choice.action.templates.prose, runtime, choice.binding);
  }
  const names = choice.action.slots
    .map((slot) => choice.binding[slot.name])
    .filter((id): id is string => Boolean(id))
    .map((id) => entityName(runtime, id));
  const sentence = [choice.action.verb, ...names].join(" ");
  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
}

export function commandPhrases(choice: Choice, runtime: Runtime): string[] {
  const phrases = [commandId(choice)];
  if (choice.action.templates?.command) {
    phrases.push(fillTemplate(choice.action.templates.command, runtime, choice.binding));
  }
  if (choice.action.templates?.prose) {
    phrases.push(fillTemplate(choice.action.templates.prose, runtime, choice.binding));
  }
  return phrases;
}

export function normaliseCommand(input: string): string {
  return input.trim().toLowerCase().replace(/[.]/g, "").replace(/\s+/g, " ");
}
