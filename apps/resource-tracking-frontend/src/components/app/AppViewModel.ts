import type { Container } from "inversify";
import { useCallback, useState } from "react";
import { AppViewModelToken, UserServiceToken, type UseUserService } from "../../view-model-definitions";

export type AppViewModel = {
    loggedIn: boolean;
    mobileOpen: boolean;
    handleDrawerClose: () => void;
    handleDrawerTransitionEnd: () => void;
    handleDrawerToggle: () => void;
    logout: () => void;
}

const appViewModelFactory = (useUserService: UseUserService) => () => useAppViewModel(useUserService);

export function useAppViewModel(useUserService: UseUserService): AppViewModel {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const {loggedIn, logout } = useUserService();


    const handleDrawerClose = useCallback(() => {
        setIsClosing(true);
        setMobileOpen(false);
    }, []);

    const handleDrawerTransitionEnd = useCallback(() => {
        setIsClosing(false);
    }, []);

    const handleDrawerToggle = useCallback(() => {
        if (!isClosing) {
            setMobileOpen(!mobileOpen);
        }
    }, [isClosing, mobileOpen]);

    return {
        loggedIn,
        mobileOpen,
        handleDrawerClose,
        handleDrawerTransitionEnd,
        handleDrawerToggle,
        logout,
    };
}

export function initializeAppViewModel(container: Container) {
    container.bind(AppViewModelToken).toResolvedValue(appViewModelFactory, [
        {
            serviceIdentifier: UserServiceToken,
        },
    ]).inSingletonScope();
} 