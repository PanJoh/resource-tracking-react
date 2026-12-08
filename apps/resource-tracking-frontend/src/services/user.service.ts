import type { Container } from "inversify";
import { useAtom, useAtomValue } from "jotai";
import { userAtomFacade } from "jotai-state";
import { UserServiceToken } from "../view-model-definitions";
import { useUserService as useJotaiUserService} from 'jotai-state';


export const useUserService = () => {
    const loggedInOrPending = useAtomValue(userAtomFacade.loggedInAtom);
    const [, login] = useAtom(userAtomFacade.loginAtom);
    const [, logout] = useAtom(userAtomFacade.logoutAtom);
    const authToken = useAtomValue(userAtomFacade.authTokenAtom);

    
    return {
        loggedIn: loggedInOrPending !== 'pending' && loggedInOrPending,
        isPending: loggedInOrPending === 'pending',
        login,
        logout,
        authToken,
    };
};

export function initializeUserService(container: Container) {
    container.bind(UserServiceToken).toConstantValue(useJotaiUserService);
}
