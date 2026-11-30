import { Platform } from 'react-native';

/**
 * ProConstruct Design System — Typography Tokens
 */
const fontFamilyBase = Platform.select({
  android: 'sans-serif',
  ios: 'System',
  default: 'System',
});

const fontFamilyMedium = Platform.select({
  android: 'sans-serif-medium',
  ios: 'System',
  default: 'System',
});

export const typography = {
  fonts: {
    regular: fontFamilyBase,
    medium: fontFamilyMedium,
    bold: fontFamilyBase,
  },
  sizes: {
    xs: 11,
    sm: 12,
    md: 14,
    base: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    hero: 28,
  },
  lineHeights: {
    xs: 15,
    sm: 17,
    md: 20,
    base: 22,
    lg: 24,
    xl: 28,
    xxl: 32,
    hero: 34,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
};

export default typography;
