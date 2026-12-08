import { VideoEffectId, VideoFilterId } from '../types';
import { CAMERA_EFFECTS, computeCombinedVideoFilterCss } from './filtersAndEffects';

export function formatCount(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 10_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(num);
}

export function getFilterCss(filter?: VideoFilterId): string {
  return computeCombinedVideoFilterCss(filter);
}

export function getEffectLabel(effect?: VideoEffectId): string {
  if (!effect || effect === 'none') return 'None';
  return CAMERA_EFFECTS.find((e) => e.id === effect)?.label || effect;
}
