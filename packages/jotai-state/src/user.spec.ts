import { vi, describe, test, beforeEach, afterEach, expect} from 'vitest';
import { createStore, type Store } from 'jotai';
import { userAtomFacade } from './user';

const fetchMock = vi.fn();

globalThis.fetch = fetchMock;

const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
} as unknown as typeof localStorage;

globalThis.localStorage = localStorageMock;

describe("user atoms test", () => {
    let store: Store;

    beforeEach(() => {
        store = createStore();
    });

    test('should mount successfuly (no auth token in local storage)', () => {
        vi.mocked(localStorageMock.getItem).mockImplementation(() => {
            return null;
        });

        store.sub(userAtomFacade.authTokenAtom, () => {});

        const authToken = store.get(userAtomFacade.authTokenAtom);
        const loggedIn = store.get(userAtomFacade.loggedInAtom);


        expect(localStorageMock.getItem).toHaveBeenCalledWith('auth-token');
        expect(authToken).toBe(null);
        expect(loggedIn).toBe(false);
    });

    test('should mount successfuly (auth token in local storage', () => {
        vi.mocked(localStorageMock.getItem).mockImplementation(() => {
            return 'some-auth-token';
        });

        store.sub(userAtomFacade.authTokenAtom, () => {});

        const authToken = store.get(userAtomFacade.authTokenAtom);
        const loggedIn = store.get(userAtomFacade.loggedInAtom);

        expect(authToken).toBe(authToken);
        expect(loggedIn).toBe(true);
    });

    test('shoul successfuly login and out', async () => {
        const testAuthtoken = 'some-auth-token';
        const testResponse = {
            json: () => Promise.resolve({token: testAuthtoken}),
        };

        fetchMock.mockImplementation(() => Promise.resolve(testResponse));

        await store.set(userAtomFacade.loginAtom, {username: 'Quaxi', password: 'quaxi-pwd'});

        let authToken = store.get(userAtomFacade.authTokenAtom);
        let loggedIn = store.get(userAtomFacade.loggedInAtom);

        expect(authToken).toBe(testAuthtoken);
        expect(loggedIn).toBe(true);

        store.set(userAtomFacade.logoutAtom);

        authToken = store.get(userAtomFacade.authTokenAtom);
        loggedIn = store.get(userAtomFacade.loggedInAtom)

        expect(authToken).toBe(null);
        expect(loggedIn).toBe(false);
    });
})