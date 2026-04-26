import type { Seat, Team, TributeState, UpgradeResult } from './types';

export const SEATS: Seat[] = ['east', 'south', 'west', 'north'];

export const SEAT_LABEL: Record<Seat, string> = {
  east: '东家',
  south: '南家',
  west: '西家',
  north: '北家',
};

export const TEAM_BY_SEAT: Record<Seat, Team> = {
  east: 'red',
  west: 'red',
  south: 'blue',
  north: 'blue',
};

export function partnerOf(seat: Seat): Seat {
  return seat === 'east' ? 'west' : seat === 'west' ? 'east' : seat === 'south' ? 'north' : 'south';
}

export function computeUpgrade(placements: Seat[]): UpgradeResult {
  if (placements.length !== 4 || new Set(placements).size !== 4) {
    throw new Error('placements must contain all four seats exactly once');
  }

  const firstSeat = placements[0];
  const winningTeam = TEAM_BY_SEAT[firstSeat];
  const partnerSeat = partnerOf(firstSeat);
  const partnerPlace = (placements.indexOf(partnerSeat) + 1) as 2 | 3 | 4;
  const steps = partnerPlace === 2 ? 3 : partnerPlace === 3 ? 2 : 1;

  const label =
    partnerPlace === 2
      ? '双下，升 3 级'
      : partnerPlace === 3
        ? '头游三游，升 2 级'
        : '头游末游，升 1 级';

  return {
    winningTeam,
    firstSeat,
    partnerSeat,
    partnerPlace,
    steps,
    label,
  };
}

export function tributeForMode(mode: TributeState['mode']): TributeState {
  if (mode === 'resist') {
    return {
      mode,
      tributeFrom: [],
      tributeTo: [],
      resisted: true,
    };
  }
  if (mode === 'double') {
    return {
      mode,
      tributeFrom: ['south', 'north'],
      tributeTo: ['east', 'west'],
      resisted: false,
    };
  }
  return {
    mode,
    tributeFrom: ['north'],
    tributeTo: ['east'],
    resisted: false,
  };
}
