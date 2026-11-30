import { Platform } from 'react-native';

/**
 * ProConstruct Design System — Elevation & Subtle Shadow Tokens
 */
export const shadows = {
  none: Platform.select({
    web: {
      boxShadow: 'none',
    },
    default: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
  }),
  card: Platform.select({
    android: {
      elevation: 2,
    },
    web: {
      boxShadow: '0px 2px 8px rgba(38, 34, 24, 0.06)',
    },
    default: {
      shadowColor: '#262218',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
  }),
  elevated: Platform.select({
    android: {
      elevation: 4,
    },
    web: {
      boxShadow: '0px 6px 14px rgba(28, 50, 38, 0.1)',
    },
    default: {
      shadowColor: '#1C3226',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
      elevation: 4,
    },
  }),
  tabBar: Platform.select({
    android: {
      elevation: 8,
    },
    web: {
      boxShadow: '0px -2px 10px rgba(38, 34, 24, 0.06)',
    },
    default: {
      shadowColor: '#262218',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 8,
    },
  }),
};

export default shadows;
