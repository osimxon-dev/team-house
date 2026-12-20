import { DEFAULT_ARRANGEMENT, type Layout, type OfficeArrangement, type Scene } from '@teamhouse/world';

export interface OfficeEditing {
  arrangement(): OfficeArrangement;
  setArrangement(value: OfficeArrangement): void;
  workerSeats(): { id: string; name: string; slot: number }[];
  seatCount(): number;
  moveSeat(id: string, slot: number): boolean;
}

export function createOfficeEditing(
  scene: Scene,
  layout: () => Layout,
  guests: () => ReadonlySet<string>,
): OfficeEditing {
  let arrangement = DEFAULT_ARRANGEMENT;
  return {
    arrangement: () => arrangement,
    setArrangement: (value) => {
      arrangement = value;
    },
    workerSeats: () =>
      scene
        .list()
        .filter((entry) => entry.leavingAt === undefined && !guests().has(entry.agent.id))
        .map(({ agent, slot }) => ({ id: agent.id, name: agent.name, slot })),
    seatCount: () => layout().slots.length,
    moveSeat: (id, slot) => !guests().has(id) && slot < layout().slots.length && scene.moveSeat(id, slot),
  };
}
