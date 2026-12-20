import type { Container, ServiceIdentifier } from "inversify";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { userAtomFacade } from "jotai-state";
import { UserServiceToken, type UserService } from "./service-definitions";
import { useCallback } from "react";
import type { SignUpRequest } from "@resource-tracking/dto";

export const UserAtomsTocken = Symbol('user-atoms-tocken') as ServiceIdentifier<typeof userAtomFacade>;

export const userServiceFactory = (userAtoms: typeof userAtomFacade) =>
    () => useUserService(userAtoms);

export const useUserService = (userAtoms: typeof userAtomFacade): UserService => {
    const loggedInOrPending = useAtomValue(userAtoms.loggedInAtom);
    const [, loginAsync] = useAtom(userAtoms.loginAtom);
    const [, logout] = useAtom(userAtoms.logoutAtom);
    const signUpPriv = useSetAtom(userAtomFacade.signupAtom);
    const signingUp = useAtomValue(userAtomFacade.signingUpAtom);
    const authToken = useAtomValue(userAtoms.authTokenAtom);

    const login = useCallback((credentials: {username: string, password: string}) => {
        loginAsync(credentials).catch(err => console.error(err));
    }, [loginAsync]);

    const signUp = useCallback(async (request: SignUpRequest) => {
        try {
            await signUpPriv(request);
            login(request);

        } catch (err) {
            console.error(err);
            return;
        }
    }, [login, signUpPriv]);

    
    return {
        loggedIn: loggedInOrPending !== 'pending' && loggedInOrPending,
        isPending: loggedInOrPending === 'pending',
        signingUp,
        login,
        logout,
        signUp,
        authToken,
    };
};

export function addUserServiceToContainer(container: Container) {
    container.bind(UserAtomsTocken).toConstantValue(userAtomFacade);
    container.bind(UserServiceToken).toResolvedValue(userServiceFactory, [
        {
            serviceIdentifier: UserAtomsTocken,
        }
    ]).inSingletonScope();
}
