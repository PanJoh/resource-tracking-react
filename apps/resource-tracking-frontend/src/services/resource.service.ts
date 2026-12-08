import type { Container } from "inversify";
import { useAtom, useAtomValue } from "jotai";
import { resourceAtomFacade, type ResourceInfo, type ResourceValueInfo } from "jotai-state";
import { ResourceServiceToken } from "../view-model-definitions";
import type { CreateResourceRequest } from "@resource-tracking/dto";
import { useCallback } from "react";

export type ResourceService = {
    resourceInfo: ResourceInfo | null;
    resourceValueInfo: ResourceValueInfo | null;
    creatingResource: boolean;
    subscribeToResource: (id: string) => void;
    unsubscribeFromResource: () => void;
    clearResource: () => void;
    updateResourceValue: (addent: number) => void;
    createResource: (resource: CreateResourceRequest) => void;
}

export function useJotaiResourceService(): ResourceService {
    const resourceInfo = useAtomValue(resourceAtomFacade.resourceInfoAtom);
    const resourceValueInfo = useAtomValue(resourceAtomFacade.resourceValueAtom);
    const [, subscribeToResource] = useAtom(resourceAtomFacade.subscribeToResourceAtom);
    const [, unsubscribeFromResource] = useAtom(resourceAtomFacade.unsubFromResourceAtom);
    const [, clearResource] = useAtom(resourceAtomFacade.clearResourceAtom);
    const [, updateResourceValue] = useAtom(resourceAtomFacade.updateResourceValueAtom);
    const [creatingResource, createResourcePriv ] = useAtom(resourceAtomFacade.createResourceAtom);

    const createResource = useCallback((resource: CreateResourceRequest) => {
        createResourcePriv(resource).catch(err => console.error(err));
    }, [createResourcePriv]);

    return {
        resourceInfo,
        resourceValueInfo,
        creatingResource,
        subscribeToResource,
        unsubscribeFromResource,
        clearResource,
        updateResourceValue,
        createResource,
    };
}

export function initializeResourceServiceForContainer(container: Container) {
    container.bind(ResourceServiceToken).toConstantValue(useJotaiResourceService);
}