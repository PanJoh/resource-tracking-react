import { createStore, type Store } from "jotai";
import { initializeResourceStore } from "./resource";
import { initializeResourcesStore, resourcesAtomFacade } from "./resources";
import { type DoRequestService } from 'axios-http-access';

function onResourceCreatedFactory(store: Store) {
    return () => store.set(resourcesAtomFacade.loadResourcesAtom);
}

export function initialize(store: Store, doRequestService: DoRequestService) {
    const onResourceCreated = onResourceCreatedFactory(store);

    initializeResourcesStore(store, doRequestService);
    initializeResourceStore(store, doRequestService, onResourceCreated);
}