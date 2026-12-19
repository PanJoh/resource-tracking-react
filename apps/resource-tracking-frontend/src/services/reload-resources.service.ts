import { createHookServiceIdentifier } from "@panjoh/react-inversify-view-models";
import type { EventBusInterface } from "event-bus";
import type { Container } from "inversify";
import type { Store } from "jotai";
import { resourcesAtomFacade } from "jotai-state";
import { EventBusToken } from "./event-bus";
import { JotaiStoreToken } from "./service-definitions";

export type ReloadResourcesService = {
    start(): void;
    stop(): void;
}

export type UseReloadResourcesService = () => ReloadResourcesService;

export const ReloadResourcesServiceToken = createHookServiceIdentifier<[], ReloadResourcesService>('reload-resources-service-token');

export const reloadResourcesServiceFactory = (eventBus: EventBusInterface, store: Store) => {
    const eventHandler = () => {
        store.set(resourcesAtomFacade.loadResourcesAtom);
    }
    
    const start = () => {
        eventBus.on('resource-created', eventHandler);  
        eventBus.on('resource-deleted', eventHandler);
    }

    const stop = () => {
        eventBus.off('resource-created', eventHandler);
        eventBus.off('resource-deleted', eventHandler);
    }

    return () => ({
      start,
      stop  
    });
}

export function initializeReloadResourcesService(container: Container) {
    container.bind(ReloadResourcesServiceToken).toResolvedValue(reloadResourcesServiceFactory, [
        {
            serviceIdentifier: EventBusToken,
        },
        {
            serviceIdentifier: JotaiStoreToken,
        }
    ]).inSingletonScope();
}