import type { ImageSourcePropType } from 'react-native';

// Obrazky vsech peti svetu ve stylu Sama, bez textu a cisel.
export const OBRAZKY_SVETU: Record<string, ImageSourcePropType> = {
  'samuv-les': require('../../assets/samuv-les-jablka.webp'),
  'mestecko-obchod': require('../../assets/mestecko-obchod.webp'),
  'samova-dilna': require('../../assets/samova-dilna.webp'),
  'samova-vyprava': require('../../assets/samova-vyprava.webp'),
  'kuchyne-laborator': require('../../assets/kuchyne-vazeni.webp'),
};
