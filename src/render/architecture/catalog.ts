import type { ArchitectureElement } from './types';

const modules = import.meta.glob('./elements/*.ts', { eager: true }) as Record<
  string,
  { element?: ArchitectureElement }
>;

const byId = new Map<string, ArchitectureElement>();
for (const mod of Object.values(modules)) {
  const element = mod.element;
  if (!element || byId.has(element.id)) continue;
  byId.set(element.id, element);
}

export const architectureById = byId;
