import { type Store } from "jotai";
import { initializeResourceStore } from "./resource";
import { initializeResourcesStore, resourcesAtomFacade } from "./resources";
import { type DoRequestService } from 'axios-http-access';

function onResourceCreatedFactory(store: Store) {
    return () => store.set(resourcesAtomFacade.loadResourcesAtom);
}

function onResourceDeletedFactory(store: Store) {
    return () => store.set(resourcesAtomFacade.loadResourcesAtom);
}

export function initialize(store: Store, doRequestService: DoRequestService) {
    const onResourceCreated = onResourceCreatedFactory(store);
    const onResourceDeleted = onResourceDeletedFactory(store);

    initializeResourcesStore(store, doRequestService);
    initializeResourceStore(store, doRequestService, onResourceCreated, onResourceDeleted);
}