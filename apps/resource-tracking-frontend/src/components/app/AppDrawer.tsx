import { Drawer, useMediaQuery, type DrawerProps } from "@mui/material";
import type { ReactNode } from "react";

export type AppDrawerProps = {
    width: number;
    mobileOpen: boolean;
    onClose: () => void;
    onTransitionEnd: () => void;
    children: ReactNode | ReactNode[];
}

function useDrawerProps({
    width,
    mobileOpen,
    onClose,
    onTransitionEnd,
}: AppDrawerProps) {
    const matchedSm = useMediaQuery(theme => theme.breakpoints.up('sm'));

    const drawerProps: DrawerProps = {
        sx: {
            display: 'block',
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width}
        }
    }

    if (matchedSm) {
        drawerProps.variant = 'permanent';
        drawerProps.open = true;
    } else {
        drawerProps.variant = 'temporary';
        drawerProps.open = mobileOpen;
        drawerProps.onClose = onClose;
        drawerProps.onTransitionEnd = onTransitionEnd;
        drawerProps.slotProps = {
            root: {
                keepMounted: true,
            },
        };
    }

    return drawerProps;
}

export default function AppDrawer(props: AppDrawerProps) {
    const drawerProps = useDrawerProps(props);
    return (
        <Drawer {...drawerProps}>
            {props.children}
        </Drawer>
    );
}