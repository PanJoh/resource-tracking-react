import type { Container } from "inversify";
import { UserServiceToken, type UserService } from "../services/service-definitions";
import { LoggedInGuardViewModelToken } from "../view-model-definitions";

export const loggedInGuardViewModelFactory = (useUserService: () => UserService) => () => {
    const { loggedIn } = useUserService();

    return { loggedIn };
}

export function initializeLoggedInGuardViewModel(container: Container) {
    container.bind(LoggedInGuardViewModelToken).toResolvedValue(loggedInGuardViewModelFactory, [
        {
            serviceIdentifier: UserServiceToken,
        }
    ])
}