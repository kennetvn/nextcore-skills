import { createTheme } from '@mui/material/styles';
import { blue } from '@mui/material/colors';

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1d4ed8',
      contrastText: '#ffffff',
      alt: blue[500], // non-literal: skipped and counted
    },
    text: {
      primary: '#9ca3af',
    },
    background: {
      default: '#ffffff',
      paper: '#f9fafb',
    },
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#93c5fd',
      contrastText: '#0f172a',
    },
    text: {
      primary: '#f1f5f9',
    },
    background: {
      default: '#0f172a',
    },
  },
});
