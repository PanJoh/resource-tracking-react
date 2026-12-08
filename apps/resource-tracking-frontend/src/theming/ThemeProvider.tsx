import type { ReactNode } from 'react';
import theme from './theme';
import { ThemeProvider as MuiThemeProvider } from '@emotion/react';

export function ThemeProvider({children}: {children: ReactNode | ReactNode[]}) {
    return <MuiThemeProvider theme={theme}>
        {children}
    </MuiThemeProvider>
}
