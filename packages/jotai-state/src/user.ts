import type { SignUpRequest } from "@resource-tracking/dto";
import { atom, useAtom } from "jotai";

export type UserState = {
    authToken: string | null;
    loggedIn: boolean;
};

const userStateAtom = atom<UserState | 'pending'>('pending');

userStateAtom.onMount = (set) => {
    const authToken = localStorage.getItem('auth-token');
    if (authToken == null) {
        set({authToken: null, loggedIn: false});
        return;
    }

    set({authToken, loggedIn: true});
}

const setLoggedOutAtom = atom(
    null,
    (_get, set) => {
        set(userStateAtom, {authToken: null, loggedIn: false}),
        localStorage.removeItem('auth-token');
    }
);

const setLoggedInAtom = atom(
    null,
    (_get, set, authToken: string) => {
        set(userStateAtom, {authToken, loggedIn: true});
        localStorage.setItem('auth-token', authToken);
    }, 
);

const loginAtom = atom(
    null,
    async (_get, set, credentials: {username: string, password: string}) => {
        set(userStateAtom, 'pending');
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify(credentials),
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const { token } = await response.json() as {token: string};

        set(setLoggedInAtom, token);
    }
);

const signingUpAtomPriv = atom(false);

const signingUpAtom = atom(get => get(signingUpAtomPriv));

const signupAtom = atom(
    null,
    async (_get, set, request: SignUpRequest) => {
        set(signingUpAtomPriv, true);
        try {
            await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/sign-up`, {
                method: 'POST',
                body: JSON.stringify(request),
                headers: {
                    'Content-Type': 'application/json',
                },
            });
        } catch (err) {
            console.error(err);
        }

        set(signingUpAtomPriv, false);
    }
)

const logoutAtom = setLoggedOutAtom;

const loggedInAtom = atom(get => {
    const userState = get(userStateAtom)
    if (userState !== 'pending') {
        return userState.loggedIn;
    }

    return 'pending';
});

const authTokenAtom = atom(get => {
    const userState = get(userStateAtom);

    if (userState !== 'pending') {
        return userState.authToken;
    }

    return null;
});

export const userAtomFacade = {
    loginAtom,
    logoutAtom,
    signupAtom,
    signingUpAtom,
    loggedInAtom,
    authTokenAtom,
};

export function useUserService() {
    const [loggedInOrPending] = useAtom(loggedInAtom);
    const [authToken] = useAtom(authTokenAtom);
    const [, loginAsync] = useAtom(loginAtom);
    const [, logout] = useAtom(logoutAtom);

    const login = (credentials: {username: string, password: string}) => {
        loginAsync(credentials).catch(err => console.error(err));
    }

    return {
        loggedIn: loggedInOrPending !== 'pending' && loggedInOrPending,
        isPending: loggedInOrPending === 'pending',
        authToken,
        login,
        logout,
    };
}



