import { winterSeason } from './winter.js';

export const SEASONS = {
  winter: winterSeason,
  // Future: spring landslide, summer tsunami + jet ski, autumn motorbike, etc.
};

export function getSeason(id = 'winter') {
  return SEASONS[id] || winterSeason;
}
