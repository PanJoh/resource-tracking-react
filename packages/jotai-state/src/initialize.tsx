import { createStore, type Store } from "jotai";
import { initializeResourceStore } from "./resource";
import { initializeResourcesStore, resourcesAtomFacade } from "./resources";
import { Axios } from 'axios';

function onResourceCreatedFactory(store: Store) {
    return () => store.set(resourcesAtomFacade.loadResourcesAtom);
}

export function initialize(store: Store, httpClient: Axios) {
    const onResourceCreated = onResourceCreatedFactory(store);

    initializeResourcesStore(store, httpClient);
    initializeResourceStore(store, httpClient, onResourceCreated);
}