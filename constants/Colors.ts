/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#0a7ea4';
const tintColorDark = '#60A5FA'; // azul claro con buen contraste en dark

export const Colors = {
  light: {
    primary: 'rgb(56,41,58)',
    text: '#11181C',
    background: 'rgb(241, 240, 241)',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    tabBarBackground: 'rgb(64,46,67)',
    border: '#E0E0E0',
    white: "#FFF",
    gray: '#687076',
    shiftcolor: '#22B3FF',
    shiftcolorContrast: '#22B3FF',
  },
  dark: {
    primary: 'rgb(56, 41, 58)',
    text: '#ECEDEE',
    background: '#0F172A',
    tint: tintColorDark,
    icon: '#E5E7EB',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorDark,
    tabBarBackground: '#020617',
    border: '#1E293B',
    white: '#FFFFFF',
    gray: '#9CA3AF',    // azul base (equivalente a light)
    shiftcolor: '#7DD3FC', // contraste para dark (mejor legibilidad)
    shiftcolorContrast: '#7DD3FC',
  },
  primary: '#3D5AFE',
  secondary: '#FF4081',
  background: '#FFFFFF',
  text: '#333333',
  inputBorder: '#CCCCCC',
};
