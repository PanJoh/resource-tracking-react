import { styled } from "@mui/material";

type NavBoxProps = {
    width: string | number;
    loggedIn: boolean
}

const AppNavContainer = styled("nav")<NavBoxProps>(({width, loggedIn, theme}) => ({
    width,
    display: 'none',
    [theme.breakpoints.up('sm')]: {
        display: loggedIn ? 'block' : 'none',
    },
    height: '100%',
    flexGrow: 0,
    flexShrink: 0,
}));

export default AppNavContainer;
