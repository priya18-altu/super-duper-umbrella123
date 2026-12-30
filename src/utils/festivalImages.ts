import { ImageSourcePropType } from 'react-native';
import { FestivalImageKey } from '../types';

export const FESTIVAL_IMAGES: Record<FestivalImageKey, ImageSourcePropType> = {
  aura: require('../../assets/festivals/aura-fest.png'),
  heritage: require('../../assets/festivals/diya-heritage.png'),
  byteforge: require('../../assets/festivals/byteforge-tech.png'),
  native: require('../../assets/festivals/roots-native.png'),
  palette: require('../../assets/festivals/palette-cultural.png'),
  neon: require('../../assets/festivals/neon-beats.png'),
};

export function getFestivalImage(
  key?: FestivalImageKey
): ImageSourcePropType | null {
  if (!key) return null;
  return FESTIVAL_IMAGES[key] ?? null;
}
