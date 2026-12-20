import type { EventBusInterface } from "event-bus";
import type { Container } from "inversify";
import type { Store } from "jotai";
import { userAtomFacade } from "jotai-state";
import { INITIALIZE_TOKEN } from "../initialization/initialize-definitions";
import { EventBusToken, JotaiStoreToken } from "./service-definitions";

export const unauthHandlerInitialization = (eventBus: EventBusInterface, store: Store) => () => {
    eventBus.on('unauth', () => {
        store.set(userAtomFacade.logoutAtom);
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
    ]);
}