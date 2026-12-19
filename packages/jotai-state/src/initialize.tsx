import { type Store } from "jotai";
import { initializeResourceStore } from "./resource";
import { initializeResourcesStore, resourcesAtomFacade } from "./resources";
import { type DoRequestService } from 'axios-http-access';
import { type EventBusInterface} from 'event-bus';

function onResourceCreatedFactory(eventBus: EventBusInterface) {
    return () => eventBus.emit<void>('resource-created', undefined);
}

function onResourceDeletedFactory(eventBus: EventBusInterface) {
    return () => eventBus.emit<void>('resource-deleted', undefined);
}

export function initialize(store: Store, doRequestService: DoRequestService, eventBus: EventBusInterface) {
    const onResourceCreated = onResourceCreatedFactory(eventBus);
    const onResourceDeleted = onResourceDeletedFactory(eventBus);

    initializeResourcesStore(store, doRequestService);
    initializeResourceStore(store, doRequestService, onResourceCreated, onResourceDeleted);
}