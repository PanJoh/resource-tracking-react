import type { EventBusInterface } from "event-bus";
import type { Container } from "inversify";
import type { Store } from "jotai";
import { type userAtomFacade } from "jotai-state";
import { INITIALIZE_TOKEN } from "../initialization/initialize-definitions";
import { EventBusToken, JotaiStoreToken, UserAtomsToken } from "./service-definitions";

export const unauthHandlerInitialization = (
    eventBus: EventBusInterface,
    store: Store,
    userAtoms: typeof userAtomFacade) => () => {
    eventBus.on('unauth', () => {
        store.set(userAtoms.logoutAtom);
    });
}

export function addUnauthHandlerToContainer(container: Container) {
    container.bind(INITIALIZE_TOKEN).toResolvedValue(unauthHandlerInitialization, [
        {
            serviceIdentifier: EventBusToken,
        },
        {
            serviceIdentifier: JotaiStoreToken,
        },
        {
            serviceIdentifier: UserAtomsToken,
        }
    ]);
}