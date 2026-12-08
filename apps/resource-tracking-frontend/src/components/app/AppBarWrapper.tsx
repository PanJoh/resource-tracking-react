import { AppBar, IconButton, styled, Toolbar, Typography, useTheme } from "@mui/material";
import MenuIcon from '@mui/icons-material/Menu';

export type AppBarWrapperProps = {
    loggedIn: boolean;
    menuButtonClicked: () => void
}

const AppBarBox = styled('div')(({theme}) => ({
    [theme.breakpoints.up('xs')]: {
        height: 48
    },
    [theme.breakpoints.up('sm')]: {
        height: 64,
    },
    flexShrink: 0,
    flexGrow: 0,
}));


export default function AppBarWrapper({ loggedIn, menuButtonClicked }: AppBarWrapperProps) {
    const theme = useTheme();

    return (
        <AppBarBox>
            <AppBar sx={{ position: 'fixed', zIndex: theme.zIndex.drawer + 1}}>
                <Toolbar sx={{ minHeight: 48, sm: {height: 64}, xs: {height: 48},}}>
                    <IconButton
                    color='inherit'
                    aria-label='open drawer'
                    edge='start'
                    onClick={menuButtonClicked}
                    sx={{
                        mr: 2,
                        display: loggedIn ? { sm: 'none',} : 'none',
                    }}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div">
                        Resource Tracking
                    </Typography>
                </Toolbar>
            </AppBar> 
        </AppBarBox>
    )
}