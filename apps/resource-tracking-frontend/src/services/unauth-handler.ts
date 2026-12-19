import type { EventBusInterface } from "event-bus";
import type { Store } from "jotai";
import { userAtomFacade } from "jotai-state";

export function initailizeUnauthHandler(store: Store, eventBus: EventBusInterface) {
    eventBus.on('unauth', () => {
        store.set(userAtomFacade.logoutAtom);
    });
}