import type { DropZoneDef, GadgetId, MissionDefinition, OperativeRole } from './types';

export interface SquadDeploySpec {
  role: OperativeRole;
  gadgets?: GadgetId[];
  /** Drop zone picked on the squad sheet; planners assign one when absent or invalid. */
  dropZoneId?: string;
}

/** The mission's drop zones, or its single insertion point as one zone. */
export const getDropZones = (mission: MissionDefinition): DropZoneDef[] => {
  if (mission.dropZones && mission.dropZones.length > 0) return mission.dropZones;
  const ins = mission.insertionPoint;
  return [
    {
      id: 'dz_insertion',
      code: 'A',
      label: 'Insertion point',
      description: 'The whole squad goes in together.',
      pos: ins.pos,
      floor: ins.floor,
      facing: 0,
      capacity: mission.maxSquadSize,
      affinity: [],
    },
  ];
};

export const canDropAt = (zone: DropZoneDef, role: OperativeRole): boolean =>
  !zone.allowedRoles || zone.allowedRoles.includes(role);

/**
 * One drop zone per squad member, in squad order. A valid player pick always stands; everyone else goes to the
 * open zone that lists their role earliest, so the squad splits the way the mission was planned.
 */
export const assignDropZones = (mission: MissionDefinition, squad: SquadDeploySpec[]): DropZoneDef[] => {
  const zones = getDropZones(mission);
  const load = new Map(zones.map((z) => [z.id, 0]));
  const result: Array<DropZoneDef | null> = squad.map((spec) => {
    const picked = zones.find((z) => z.id === spec.dropZoneId);
    if (!picked || !canDropAt(picked, spec.role)) return null;
    load.set(picked.id, load.get(picked.id)! + 1);
    return picked;
  });

  const fit = (zone: DropZoneDef, role: OperativeRole): number => {
    const rank = zone.affinity.indexOf(role);
    return rank >= 0 ? 100 - rank : 0;
  };

  squad.forEach((spec, i) => {
    if (result[i]) return;
    const allowed = zones.filter((z) => canDropAt(z, spec.role));
    const candidates = allowed.length > 0 ? allowed : zones;
    const open = candidates.filter((z) => load.get(z.id)! < z.capacity);
    const pool = open.length > 0 ? open : candidates;
    const best = pool.reduce((a, b) => {
      const fa = fit(a, spec.role);
      const fb = fit(b, spec.role);
      if (fb !== fa) return fb > fa ? b : a;
      return load.get(b.id)! < load.get(a.id)! ? b : a;
    });
    load.set(best.id, load.get(best.id)! + 1);
    result[i] = best;
  });

  return result as DropZoneDef[];
};

/** The next zone this role may drop at, for cycling the choice on the squad sheet. */
export const nextDropZoneFor = (mission: MissionDefinition, role: OperativeRole, currentId: string): DropZoneDef => {
  const allowed = getDropZones(mission).filter((z) => canDropAt(z, role));
  if (allowed.length === 0) return getDropZones(mission)[0]!;
  const idx = allowed.findIndex((z) => z.id === currentId);
  return allowed[(idx + 1) % allowed.length]!;
};
