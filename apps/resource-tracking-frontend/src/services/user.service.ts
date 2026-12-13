import type { Container, ServiceIdentifier } from "inversify";
import { useAtom, useAtomValue } from "jotai";
import { userAtomFacade } from "jotai-state";
import { UserServiceToken } from "../view-model-definitions";
import { useCallback } from "react";

export const UserAtomsTocken = Symbol('user-atoms-tocken') as ServiceIdentifier<typeof userAtomFacade>;

export const userServiceFactory = (userAtoms: typeof userAtomFacade) =>
    () => useUserService(userAtoms);

export const useUserService = (userAtoms: typeof userAtomFacade) => {
    const loggedInOrPending = useAtomValue(userAtoms.loggedInAtom);
    const [, loginAsync] = useAtom(userAtoms.loginAtom);
    const [, logout] = useAtom(userAtoms.logoutAtom);
    const authToken = useAtomValue(userAtoms.authTokenAtom);

    const login = useCallback((credentials: {username: string, password: string}) => {
        loginAsync(credentials).catch(err => console.error(err));
    }, [loginAsync]);

    
    return {
        loggedIn: loggedInOrPending !== 'pending' && loggedInOrPending,
        isPending: loggedInOrPending === 'pending',
        login,
        logout,
        authToken,
    };
};

export function initializeUserService(container: Container) {
    container.bind(UserAtomsTocken).toConstantValue(userAtomFacade);
    container.bind(UserServiceToken).toResolvedValue(userServiceFactory, [
        {
            serviceIdentifier: UserAtomsTocken,
        }
    ]).inSingletonScope();
}
