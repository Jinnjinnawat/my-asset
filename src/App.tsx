import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import Login from './features/assets/pages/login'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#93000b', dark: '#760009', contrastText: '#fff' },
    background: { default: '#fbf9f9', paper: '#fff' },
    text: { primary: '#1b1c1c', secondary: '#5b403d' },
    divider: '#eadbd9',
    success: { main: '#137333' },
    warning: { main: '#8c4a00' },
    error: { main: '#ba1a1a' },
  },
  typography: {
    fontFamily: '"IBM Plex Sans Thai", sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 8, boxShadow: 'none' } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 12 } } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: '#fff' } } },
  },
})

function App() {
  return <ThemeProvider theme={theme}><CssBaseline /><Login /></ThemeProvider>
}

export default App
