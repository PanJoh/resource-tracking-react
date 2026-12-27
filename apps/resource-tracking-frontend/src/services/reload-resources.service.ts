import type { EventBusInterface } from "event-bus";
import type { Container } from "inversify";
import type { Store } from "jotai";
import { type resourcesAtomFacade } from "jotai-state";
import { EventBusToken, ResourcesAtomsToken } from "./service-definitions";
import { JotaiStoreToken, ReloadResourcesServiceToken } from "./service-definitions";


export const reloadResourcesServiceFactory = (
    eventBus: EventBusInterface,
    store: Store,
    resourcesAtoms: typeof resourcesAtomFacade) => {
    const eventHandler = () => {
        store.set(resourcesAtoms.loadResourcesAtom);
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

export function addReloadResourcesServiceToContainer(container: Container) {
    container.bind(ReloadResourcesServiceToken).toResolvedValue(reloadResourcesServiceFactory, [
        {
            serviceIdentifier: EventBusToken,
        },
        {
            serviceIdentifier: JotaiStoreToken,
        },
        {
            serviceIdentifier: ResourcesAtomsToken,
        }
    ]).inSingletonScope();
}