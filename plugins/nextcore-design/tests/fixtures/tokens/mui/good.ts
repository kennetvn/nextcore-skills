import { createTheme } from '@mui/material/styles';
import { indigo } from '@mui/material/colors';

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1d4ed8',
      contrastText: '#ffffff',
      alt: indigo[700], // non-literal: skipped and counted
    },
    text: {
      primary: '#111827',
      secondary: '#374151',
    },
    background: {
      default: '#ffffff',
      paper: '#f8fafc',
    },
  },
});

export const darkTheme = {
  palette: {
    mode: 'dark',
    primary: {
      main: '#93c5fd',
      contrastText: '#0f172a',
    },
    text: {
      primary: '#f8fafc',
      secondary: '#cbd5e1',
    },
    background: {
      default: '#0f172a',
      paper: '#1e293b',
    },
  },
};
