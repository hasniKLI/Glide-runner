// Camera looks down +Z from behind the skier, so world +X is screen-left.
export const LANES = [2.35, 0, -2.35];
export const LANE_COUNT = 3;

export const STORAGE_KEYS = {
  best: 'glide-runner-best',
  skin: 'glide-runner-skin',
  tutorial: 'glide-runner-tutorial',
  pseudo: 'glide-runner-pseudo',
  mute: 'glide-runner-mute',
};

export const SKINS = [
  { id: 'givre', name: 'Givre', color: 0x7af0ff, belly: 0xd8fbff },
  { id: 'flash', name: 'Flash', color: 0xff4fd8, belly: 0xffd0f3 },
  { id: 'pulse', name: 'Pulse', color: 0x8dff6a, belly: 0xe4ffd6 },
  { id: 'sunset', name: 'Sunset', color: 0xff9a3c, belly: 0xffe0c2 },
  { id: 'nuit', name: 'Nuit', color: 0x8b7cff, belly: 0xd9d4ff },
  { id: 'arctic', name: 'Arctic', color: 0xf4f7ff, belly: 0xffffff },
];

export const HATS = [
  { id: 'none', name: 'Aucun' },
  { id: 'bonnet', name: 'Bonnet' },
  { id: 'casque', name: 'Casque' },
  { id: 'pompom', name: 'Pompon' },
];

export const PHYS = {
  baseSpeed: 16,
  maxSpeed: 38,
  accelPerMeter: 0.014,
  laneLerp: 14,
  gravity: 38,
  jumpVel: 13.2,
  snowballMax: 3,
  dizzyTime: 2.1,
  stumbleTime: 1.15,
  stumbleWindow: 4.4,
  recoverDelay: 4.6,
  boostTime: 7.2,
  boostMul: 1.45,
  avalancheStart: 16,
  avalancheCatch: 2.4,
  coinLossOnBoom: 12,
  rampLen: 9.2,
  rampHeight: 1.48,
  crashTime: 1.05,
};
