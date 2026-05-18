import { MD3DarkTheme, MD3LightTheme, configureFonts } from 'react-native-paper';

const fontConfig = configureFonts({ config: { fontFamily: 'System' } });

export const lightTheme = {
  ...MD3LightTheme,
  fonts: fontConfig,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6C63FF',
    secondary: '#FF6584',
    background: '#F8F9FE',
    surface: '#FFFFFF',
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  fonts: fontConfig,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#8B85FF',
    secondary: '#FF7A96',
    background: '#12121F',
    surface: '#1E1E32',
  },
};
