import type { Container, ServiceIdentifier } from "inversify";
import { useAtom, useAtomValue } from "jotai";
import { resourceAtomFacade, type ResourceInfo, type ResourceValueInfo } from "jotai-state";
import { ResourceServiceToken } from "../view-model-definitions";
import type { CreateResourceRequest } from "@resource-tracking/dto";
import { useCallback } from "react";

export type ResourceService = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
    resourceDeleted: boolean | null;
    creatingResource: boolean;
    deletingResource: boolean;
    subscribeToResource: (id: string) => void;
    unsubscribeFromResource: () => void;
    clearResource: () => void;
    updateResourceValue: (addent: number) => void;
    createResource: (resource: CreateResourceRequest) => void;
    deleteResource: (id: string) => void;
}

export const resourceAtomsToken = Symbol('resources-atoms-token') as ServiceIdentifier<typeof resourceAtomFacade>;

export const jotaiResourceServiceFactory = (resourceAtoms: typeof resourceAtomFacade) =>
        () => useJotaiResourceService(resourceAtoms);

export function useJotaiResourceService(resourceAtoms: typeof resourceAtomFacade): ResourceService {
    const resourceInfo = useAtomValue(resourceAtoms.resourceInfoAtom);
    const resourceValueInfo = useAtomValue(resourceAtoms.resourceValueAtom);
    const resourceDeleted = useAtomValue(resourceAtomFacade.resourceDeletedAtom);
    const [, subscribeToResource] = useAtom(resourceAtoms.subscribeToResourceAtom);
    const [, unsubscribeFromResource] = useAtom(resourceAtoms.unsubFromResourceAtom);
    const [, clearResource] = useAtom(resourceAtoms.clearResourceAtom);
    const [, updateResourceValue] = useAtom(resourceAtoms.updateResourceValueAtom);
    const [creatingResource, createResourcePriv ] = useAtom(resourceAtoms.createResourceAtom);
    const [deletingResource, deleteResourcePriv ] = useAtom(resourceAtoms.deleteResourceAtom);

    const createResource = useCallback((resource: CreateResourceRequest) => {
        createResourcePriv(resource).catch(err => console.error(err));
    }, [createResourcePriv]);

    const deleteResource = useCallback((id: string) => {
        deleteResourcePriv(id).catch(err => console.error(err));
    }, [deleteResourcePriv]);

    return {
        resourceInfo,
        resourceValueInfo,
        resourceDeleted,
        creatingResource,
        deletingResource,
        subscribeToResource,
        unsubscribeFromResource,
        clearResource,
        updateResourceValue,
        createResource,
        deleteResource,
    };
}

export function initializeResourceService(container: Container) {
    container.bind(resourceAtomsToken).toConstantValue(resourceAtomFacade);
    container.bind(ResourceServiceToken).toResolvedValue(jotaiResourceServiceFactory, [
        {
            serviceIdentifier: resourceAtomsToken,
        }
    ]).inSingletonScope();
}