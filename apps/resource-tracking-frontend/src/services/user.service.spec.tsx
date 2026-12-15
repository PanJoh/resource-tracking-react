import { vi, describe, test, afterEach, beforeEach, expect,  } from 'vitest';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import { userServiceFactory } from './user.service';
import { type Store as JotaiStore, atom, createStore, Provider } from 'jotai'; 
import type { UserService } from '../view-model-definitions';
import type { ReactNode } from 'react';
import type { userAtomFacade } from 'jotai-state';

const loginAtomSetterMock = vi.fn();
const logoutAtomSetterMock = vi.fn();
const signupAtomSetterMock = vi.fn();
const loggedInAtom = atom<boolean | 'pending'>('pending');
const loginAtom = atom(null, loginAtomSetterMock);
const logoutAtom  = atom(null, logoutAtomSetterMock);
const authTokenAtom = atom<string | null>(null);
const signingUpAtom = atom(false);
const signupAtom = atom(null, signupAtomSetterMock);

const userAtomFacadeMock: typeof userAtomFacade = {
    loggedInAtom,
    loginAtom,
    logoutAtom,
    authTokenAtom,
    signingUpAtom,
    signupAtom,
};

const useUserService = userServiceFactory(userAtomFacadeMock);



describe('User Service Hook Tests', () => {
    let serviceRenderResult: RenderHookResult<UserService, void>
    const jotaiStore: JotaiStore = createStore();

    afterEach(() => vi.clearAllMocks());

    beforeEach(() => {
        function Wrapper({children}: {children: ReactNode}) {
            return <Provider store={jotaiStore}>{children}</Provider>
        };

        jotaiStore.set(loggedInAtom, 'pending');
        jotaiStore.set(authTokenAtom, null);
        serviceRenderResult = renderHook(useUserService, {
            wrapper: Wrapper,
        });
    });

    test('should return the right initial values', () => {
        const {loggedIn, isPending, authToken} = serviceRenderResult.result.current;


        expect(loggedIn).toBe(false);
        expect(isPending).toBe(true);
        expect(authToken).toBe(null);
    });

    test('should return the right changed values after rerender', () => {
        const testAuthToken = 'abcdefghi';
        jotaiStore.set(authTokenAtom, testAuthToken);
        jotaiStore.set(loggedInAtom, false);

        serviceRenderResult.rerender();



        let currentRenderResult = serviceRenderResult.result.current;
        expect(currentRenderResult.authToken).toBe(testAuthToken);
        expect(currentRenderResult.isPending).toBe(false);
        expect(currentRenderResult.loggedIn).toBe(false);

        jotaiStore.set(loggedInAtom, true);

        serviceRenderResult.rerender();
    

        currentRenderResult = serviceRenderResult.result.current;
        expect(currentRenderResult.authToken).toBe(testAuthToken);
        expect(currentRenderResult.isPending).toBe(false);
        expect(currentRenderResult.loggedIn).toBe(true);
    });

    test('should call login atom set with correct credentials', () => {
        const { login } = serviceRenderResult.result.current;
        loginAtomSetterMock.mockReturnValue(Promise.resolve());
        const credentials = {username: 'JohnDoe', password: '123456'};

        login(credentials);

        expect(loginAtomSetterMock).toHaveBeenCalledOnce();
        expect(loginAtomSetterMock.mock.calls[0][2]).toEqual(credentials);
    });

    test('should call logout atom set', () => {
        const { logout } = serviceRenderResult.result.current;

        logout();
        expect(logoutAtomSetterMock).toHaveBeenCalledOnce();
    })
});